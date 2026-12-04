import { AgencyStaff } from './AgencyStaff';
import {
  ReleaseRecord,
  RequestStatus,
  ServiceCategory,
  ServiceRequestDTO,
  StatusLogEntry,
} from './types';

const ALLOWED_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  [RequestStatus.Pending]: [RequestStatus.UnderReview],
  [RequestStatus.UnderReview]: [RequestStatus.Approved, RequestStatus.Pending],
  [RequestStatus.Approved]: [RequestStatus.Released, RequestStatus.UnderReview],
  [RequestStatus.Released]: [],
};

export class ServiceRequest {
  private readonly _id: string;
  private readonly _referenceNumber: string;
  private readonly _citizenId: string;
  private readonly _serviceCode: string;
  private readonly _serviceName: string;
  private readonly _category: ServiceCategory;
  private _purpose: string;
  private _status: RequestStatus;
  private readonly _feeAmount: number;
  private readonly _submittedAt: string;
  private _updatedAt: string;
  private _assignedStaffId: string;
  private _notes: string;
  private _submittedRequirements: string[];
  private _statusHistory: StatusLogEntry[];
  private _releaseRecord: ReleaseRecord | null;
  private readonly _createdBy: string;

  constructor(dto: ServiceRequestDTO) {
    this._id = dto.id;
    this._referenceNumber = dto.referenceNumber;
    this._citizenId = dto.citizenId;
    this._serviceCode = dto.serviceCode;
    this._serviceName = dto.serviceName;
    this._category = dto.category;
    this._purpose = dto.purpose.trim().slice(0, 300);
    this._status = dto.status;
    this._feeAmount = dto.feeAmount;
    this._submittedAt = dto.submittedAt;
    this._updatedAt = dto.updatedAt;
    this._assignedStaffId = dto.assignedStaffId;
    this._notes = (dto.notes || '').slice(0, 500);
    this._submittedRequirements = [...(dto.submittedRequirements || [])].slice(0, 20);
    this._statusHistory = (dto.statusHistory || []).map((entry) => ({ ...entry }));
    this._releaseRecord = dto.releaseRecord ? { ...dto.releaseRecord } : null;
    this._createdBy = dto.createdBy;
  }

  get id(): string {
    return this._id;
  }

  get referenceNumber(): string {
    return this._referenceNumber;
  }

  get citizenId(): string {
    return this._citizenId;
  }

  get serviceCode(): string {
    return this._serviceCode;
  }

  get serviceName(): string {
    return this._serviceName;
  }

  get category(): ServiceCategory {
    return this._category;
  }

  get purpose(): string {
    return this._purpose;
  }

  get status(): RequestStatus {
    return this._status;
  }

  get feeAmount(): number {
    return this._feeAmount;
  }

  get submittedAt(): string {
    return this._submittedAt;
  }

  get updatedAt(): string {
    return this._updatedAt;
  }

  get assignedStaffId(): string {
    return this._assignedStaffId;
  }

  get notes(): string {
    return this._notes;
  }

  get submittedRequirements(): string[] {
    return [...this._submittedRequirements];
  }

  get statusHistory(): StatusLogEntry[] {
    return this._statusHistory.map((entry) => ({ ...entry }));
  }

  get releaseRecord(): ReleaseRecord | null {
    return this._releaseRecord ? { ...this._releaseRecord } : null;
  }

  get createdBy(): string {
    return this._createdBy;
  }

  public isActive(): boolean {
    return this._status !== RequestStatus.Released;
  }

  public isCompleted(): boolean {
    return this._status === RequestStatus.Released;
  }

  public getNextAllowedStatuses(): RequestStatus[] {
    return [...ALLOWED_TRANSITIONS[this._status]];
  }

  public canTransitionTo(nextStatus: RequestStatus): boolean {
    return ALLOWED_TRANSITIONS[this._status].includes(nextStatus);
  }

  public updateNotes(notes: string): void {
    this._notes = notes.trim().slice(0, 500);
    this._updatedAt = new Date().toISOString();
  }

  public updateStatus(
    nextStatus: RequestStatus,
    staff: AgencyStaff,
    remarks: string,
    releaseInfo?: { releaseNumber: string; claimedBy: string; orNumber: string }
  ): void {
    if (!this.canTransitionTo(nextStatus)) {
      throw new Error(`Cannot change status from ${this._status} to ${nextStatus}.`);
    }

    if (nextStatus === RequestStatus.UnderReview && !staff.canReview()) {
      throw new Error(`${staff.fullName} does not have review permissions.`);
    }

    if (nextStatus === RequestStatus.Approved && !staff.canApprove()) {
      throw new Error(
        `${staff.fullName} (${staff.getRoleLabel()}) cannot approve applications. Administrator or Processing Officer role required.`
      );
    }

    if (nextStatus === RequestStatus.Released) {
      if (!staff.canRelease()) {
        throw new Error(`${staff.fullName} does not have release permissions.`);
      }
      if (!releaseInfo || !releaseInfo.claimedBy.trim()) {
        throw new Error('Claimant name is required to release an official document.');
      }
    }

    const now = new Date().toISOString();
    this._status = nextStatus;
    this._updatedAt = now;
    this._assignedStaffId = staff.uid;

    this._statusHistory.push({
      status: nextStatus,
      timestamp: now,
      officerId: staff.uid,
      officerName: staff.fullName,
      remarks: remarks.trim() || `Status updated to ${nextStatus}.`,
    });

    if (nextStatus === RequestStatus.Released && releaseInfo) {
      this._releaseRecord = {
        releaseNumber: releaseInfo.releaseNumber,
        releasedAt: now,
        releasedById: staff.uid,
        releasedByName: staff.fullName,
        claimedBy: releaseInfo.claimedBy.trim(),
        orNumber: releaseInfo.orNumber.trim() || 'EXEMPT',
      };
    }
  }

  public toJSON(): ServiceRequestDTO {
    return {
      id: this._id,
      referenceNumber: this._referenceNumber,
      citizenId: this._citizenId,
      serviceCode: this._serviceCode,
      serviceName: this._serviceName,
      category: this._category,
      purpose: this._purpose,
      status: this._status,
      feeAmount: this._feeAmount,
      submittedAt: this._submittedAt,
      updatedAt: this._updatedAt,
      assignedStaffId: this._assignedStaffId,
      notes: this._notes,
      submittedRequirements: [...this._submittedRequirements],
      statusHistory: this._statusHistory.map((entry) => ({ ...entry })),
      releaseRecord: this._releaseRecord ? { ...this._releaseRecord } : null,
      createdBy: this._createdBy,
    };
  }

  public static fromJSON(dto: ServiceRequestDTO): ServiceRequest {
    return new ServiceRequest(dto);
  }
}
