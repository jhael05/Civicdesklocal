import { AgencyStaffDTO, STAFF_ROLE_LABELS, StaffRole } from './types';

export class AgencyStaff {
  private readonly _uid: string;
  private readonly _email: string;
  private _displayName: string;
  private _photoURL: string;
  private _employeeCode: string;
  private _role: StaffRole;
  private _officeUnit: string;
  private _active: boolean;
  private readonly _createdAt: string;
  private _updatedAt: string;

  constructor(dto: AgencyStaffDTO) {
    this._uid = dto.uid;
    this._email = dto.email;
    this._displayName = dto.displayName;
    this._photoURL = dto.photoURL || '';
    this._employeeCode = dto.employeeCode || '';
    this._role = dto.role;
    this._officeUnit = dto.officeUnit;
    this._active = dto.active;
    this._createdAt = dto.createdAt;
    this._updatedAt = dto.updatedAt;
  }

  get id(): string {
    return this._uid;
  }

  get uid(): string {
    return this._uid;
  }

  get email(): string {
    return this._email;
  }

  get fullName(): string {
    return this._displayName;
  }

  get displayName(): string {
    return this._displayName;
  }

  get photoURL(): string {
    return this._photoURL;
  }

  get employeeCode(): string {
    return this._employeeCode;
  }

  get role(): StaffRole {
    return this._role;
  }

  get officeUnit(): string {
    return this._officeUnit;
  }

  get active(): boolean {
    return this._active;
  }

  get createdAt(): string {
    return this._createdAt;
  }

  get updatedAt(): string {
    return this._updatedAt;
  }

  public getRoleLabel(): string {
    return STAFF_ROLE_LABELS[this._role] || this._role;
  }

  public isAdmin(): boolean {
    return this._active && this._role === StaffRole.Admin;
  }

  public isActiveStaff(): boolean {
    return (
      this._active &&
      (this._role === StaffRole.Admin ||
        this._role === StaffRole.Officer ||
        this._role === StaffRole.Clerk)
    );
  }

  public canReview(): boolean {
    return this.isActiveStaff();
  }

  public canApprove(): boolean {
    return (
      this._active &&
      (this._role === StaffRole.Admin || this._role === StaffRole.Officer)
    );
  }

  public canRelease(): boolean {
    return this.isActiveStaff();
  }

  public getDisplayLabel(): string {
    return `${this._displayName} · ${this.getRoleLabel()}`;
  }

  public toJSON(): AgencyStaffDTO {
    return {
      uid: this._uid,
      email: this._email,
      displayName: this._displayName,
      photoURL: this._photoURL,
      employeeCode: this._employeeCode,
      role: this._role,
      officeUnit: this._officeUnit,
      active: this._active,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }

  public static fromJSON(dto: AgencyStaffDTO): AgencyStaff {
    return new AgencyStaff(dto);
  }
}
