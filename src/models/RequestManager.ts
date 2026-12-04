import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { AgencyStaff } from './AgencyStaff';
import { Citizen } from './Citizen';
import { buildSeedCitizens, buildSeedRequests } from './seedData';
import { ServiceRequest } from './ServiceRequest';
import {
  AgencyStaffDTO,
  AgencySummary,
  CitizenDTO,
  RequestStatus,
  SERVICE_CATALOG,
  ServiceCategory,
  ServiceRequestDTO,
  StaffRole,
} from './types';

export class RequestManager {
  private _citizens: Citizen[] = [];
  private _staffList: AgencyStaff[] = [];
  private _requests: ServiceRequest[] = [];
  private _activeStaff: AgencyStaff | null = null;
  private _authReady = false;
  private _firebaseUser: User | null = null;
  private _hasAutoSeeded = false;

  private _unsubProfile: Unsubscribe | null = null;
  private _unsubCitizens: Unsubscribe | null = null;
  private _unsubRequests: Unsubscribe | null = null;
  private _unsubUsers: Unsubscribe | null = null;

  public isAuthReady(): boolean {
    return this._authReady;
  }

  public isSignedIn(): boolean {
    return this._firebaseUser !== null && this._activeStaff !== null;
  }

  public isActiveStaff(): boolean {
    return this._activeStaff !== null && this._activeStaff.isActiveStaff();
  }

  public getFirebaseUser(): User | null {
    return this._firebaseUser;
  }

  public getActiveStaff(): AgencyStaff | null {
    return this._activeStaff;
  }

  public getStaffList(): AgencyStaff[] {
    return [...this._staffList].sort((a, b) =>
      a.displayName.localeCompare(b.displayName)
    );
  }

  public getCitizens(): Citizen[] {
    return [...this._citizens].sort((a, b) => a.lastName.localeCompare(b.lastName));
  }

  public getCitizenById(id: string): Citizen | undefined {
    return this._citizens.find((c) => c.id === id);
  }

  public getAllRequests(): ServiceRequest[] {
    return [...this._requests].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  public getRequestById(id: string): ServiceRequest | undefined {
    return this._requests.find((r) => r.id === id);
  }

  public getRequestsByCitizen(citizenId: string): ServiceRequest[] {
    return this.getAllRequests().filter((r) => r.citizenId === citizenId);
  }

  private extractTrailingSeq(code: string, fallback: number): number {
    const match = code.match(/(\d+)$/);
    if (!match) return fallback;
    const parsed = Number.parseInt(match[1], 10);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  public getSuggestedNextOrNumber(): string {
    let maxOr = 991508;
    for (const req of this._requests) {
      if (req.releaseRecord?.orNumber && req.releaseRecord.orNumber !== 'EXEMPT') {
        maxOr = Math.max(maxOr, this.extractTrailingSeq(req.releaseRecord.orNumber, maxOr));
      }
    }
    return `OR-${maxOr + 1}`;
  }

  public getReleaseLogs(query: string = ''): ServiceRequest[] {
    const q = query.trim().toLowerCase();
    return this.getAllRequests()
      .filter((r) => r.isCompleted() && r.releaseRecord !== null)
      .filter((r) => {
        if (!q) return true;
        const citizen = this.getCitizenById(r.citizenId);
        const rel = r.releaseRecord!;
        return (
          r.referenceNumber.toLowerCase().includes(q) ||
          r.serviceName.toLowerCase().includes(q) ||
          rel.releaseNumber.toLowerCase().includes(q) ||
          rel.claimedBy.toLowerCase().includes(q) ||
          rel.orNumber.toLowerCase().includes(q) ||
          (citizen && citizen.getFullName().toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const dateA = new Date(a.releaseRecord!.releasedAt).getTime();
        const dateB = new Date(b.releaseRecord!.releasedAt).getTime();
        return dateB - dateA;
      });
  }

  public getAgencySummary(): AgencySummary {
    const byCategory: Record<ServiceCategory, number> = {
      [ServiceCategory.Certification]: 0,
      [ServiceCategory.Clearance]: 0,
      [ServiceCategory.Permit]: 0,
      [ServiceCategory.OfficialRecord]: 0,
    };

    let pendingCount = 0;
    let underReviewCount = 0;
    let approvedCount = 0;
    let releasedCount = 0;
    let totalCollectedFees = 0;

    for (const req of this._requests) {
      byCategory[req.category] += 1;
      switch (req.status) {
        case RequestStatus.Pending:
          pendingCount += 1;
          break;
        case RequestStatus.UnderReview:
          underReviewCount += 1;
          break;
        case RequestStatus.Approved:
          approvedCount += 1;
          break;
        case RequestStatus.Released:
          releasedCount += 1;
          totalCollectedFees += req.feeAmount;
          break;
      }
    }

    return {
      totalRequests: this._requests.length,
      activeRequests: pendingCount + underReviewCount + approvedCount,
      pendingCount,
      underReviewCount,
      approvedCount,
      releasedCount,
      registeredCitizens: this._citizens.length,
      totalCollectedFees,
      byCategory,
    };
  }

  public async signInWithGoogle(): Promise<void> {
    await signInWithPopup(auth, googleProvider);
  }

  public async signOut(): Promise<void> {
    this.clearDataSubscriptions();
    this._activeStaff = null;
    this._firebaseUser = null;
    this._citizens = [];
    this._requests = [];
    this._staffList = [];
    await firebaseSignOut(auth);
  }

  private clearDataSubscriptions(): void {
    this._unsubCitizens?.();
    this._unsubCitizens = null;
    this._unsubRequests?.();
    this._unsubRequests = null;
    this._unsubUsers?.();
    this._unsubUsers = null;
  }

  private clearAllSubscriptions(): void {
    this._unsubProfile?.();
    this._unsubProfile = null;
    this.clearDataSubscriptions();
  }

  public subscribe(onChange: () => void, onError: (err: Error) => void): () => void {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      this.clearAllSubscriptions();
      this._firebaseUser = fbUser;

      if (!fbUser) {
        this._activeStaff = null;
        this._citizens = [];
        this._requests = [];
        this._staffList = [];
        this._authReady = true;
        onChange();
        return;
      }

      try {
        await this.ensureUserDocument(fbUser);

        const userDocRef = doc(db, 'users', fbUser.uid);
        this._unsubProfile = onSnapshot(
          userDocRef,
          async (snap) => {
            if (!snap.exists()) return;
            const staff = AgencyStaff.fromJSON(snap.data() as AgencyStaffDTO);
            const prevActive = this._activeStaff?.isActiveStaff() ?? false;
            const prevAdmin = this._activeStaff?.isAdmin() ?? false;
            this._activeStaff = staff;
            this._authReady = true;

            if (staff.isActiveStaff() && !prevActive) {
              this.attachOperationalListeners(staff, onChange, onError);
              if (staff.isAdmin() && !this._hasAutoSeeded) {
                this._hasAutoSeeded = true;
                await this.seedIfEmpty(staff.uid);
              }
            } else if (!staff.isActiveStaff()) {
              this.clearDataSubscriptions();
              this._citizens = [];
              this._requests = [];
              this._staffList = [];
            } else if (staff.isAdmin() && !prevAdmin) {
              this.attachUsersListener(onChange, onError);
            }

            onChange();
          },
          (err) => {
            try {
              handleFirestoreError(err, OperationType.GET, `users/${fbUser.uid}`);
            } catch (wrapped) {
              onError(wrapped as Error);
            }
          }
        );
      } catch (err) {
        this._authReady = true;
        onError(err instanceof Error ? err : new Error(String(err)));
        onChange();
      }
    });

    return () => {
      unsubAuth();
      this.clearAllSubscriptions();
    };
  }

  private async ensureUserDocument(fbUser: User): Promise<void> {
    if (!fbUser.email) {
      throw new Error('Your Google account did not return an email address. Please try another Google account.');
    }
    const userPath = `users/${fbUser.uid}`;
    const ref = doc(db, 'users', fbUser.uid);
    try {
      const existing = await getDoc(ref);
      const now = new Date().toISOString();
      const email = fbUser.email.toLowerCase();
      const isBootstrap = email === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      if (!existing.exists()) {
        const dto: AgencyStaffDTO = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: (fbUser.displayName || email.split('@')[0] || 'Agency User').slice(0, 120),
          photoURL: (fbUser.photoURL || '').slice(0, 500),
          employeeCode: isBootstrap ? 'EMP-0001' : '',
          role: isBootstrap ? StaffRole.Admin : StaffRole.Pending,
          officeUnit: isBootstrap
            ? 'Office of the City Registrar'
            : 'Awaiting Role Assignment',
          active: isBootstrap,
          createdAt: now,
          updatedAt: now,
        };
        await setDoc(ref, dto);
      } else {
        const data = existing.data() as AgencyStaffDTO;
        const nextDisplayName = (fbUser.displayName || data.displayName || 'Agency User').slice(0, 120);
        const nextPhotoURL = (fbUser.photoURL || '').slice(0, 500);
        const needsBootstrapUpgrade =
          isBootstrap && (data.role !== StaffRole.Admin || !data.active);

        if (
          needsBootstrapUpgrade ||
          data.displayName !== nextDisplayName ||
          (data.photoURL || '') !== nextPhotoURL
        ) {
          const patch: Partial<AgencyStaffDTO> = {
            displayName: nextDisplayName,
            photoURL: nextPhotoURL,
            updatedAt: now,
          };
          if (needsBootstrapUpgrade) {
            patch.role = StaffRole.Admin;
            patch.active = true;
            patch.employeeCode = data.employeeCode || 'EMP-0001';
            patch.officeUnit =
              !data.officeUnit || data.officeUnit === 'Awaiting Role Assignment'
                ? 'Office of the City Registrar'
                : data.officeUnit;
          }
          await updateDoc(ref, patch);
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }
  }

  private attachOperationalListeners(
    staff: AgencyStaff,
    onChange: () => void,
    onError: (err: Error) => void
  ): void {
    this.clearDataSubscriptions();

    this._unsubCitizens = onSnapshot(
      collection(db, 'citizens'),
      (snap) => {
        this._citizens = snap.docs.map((d) => Citizen.fromJSON(d.data() as CitizenDTO));
        onChange();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'citizens');
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    );

    this._unsubRequests = onSnapshot(
      collection(db, 'requests'),
      (snap) => {
        this._requests = snap.docs.map((d) =>
          ServiceRequest.fromJSON(d.data() as ServiceRequestDTO)
        );
        onChange();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'requests');
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    );

    if (staff.isAdmin()) {
      this.attachUsersListener(onChange, onError);
    }
  }

  private attachUsersListener(
    onChange: () => void,
    onError: (err: Error) => void
  ): void {
    this._unsubUsers?.();
    this._unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        this._staffList = snap.docs.map((d) =>
          AgencyStaff.fromJSON(d.data() as AgencyStaffDTO)
        );
        onChange();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'users');
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    );
  }

  private async seedIfEmpty(adminUid: string): Promise<void> {
    try {
      const citSnap = await getDocs(collection(db, 'citizens'));
      const reqSnap = await getDocs(collection(db, 'requests'));
      if (citSnap.empty && reqSnap.empty) {
        await this.resetToSampleData(adminUid);
      }
    } catch {
      // Non-fatal if initial seed check encounters transient offline state
    }
  }

  public async resetToSampleData(explicitAdminUid?: string): Promise<void> {
    const admin = this._activeStaff;
    const uid = explicitAdminUid || admin?.uid;
    if (!uid || (admin && !admin.isAdmin())) {
      throw new Error('Only an Administrator can reset sample agency records.');
    }

    const citizens = buildSeedCitizens(uid);
    const requests = buildSeedRequests(uid);
    const seedCitizenIds = new Set(citizens.map((c) => c.id));
    const seedRequestIds = new Set(requests.map((r) => r.id));

    try {
      const [existingReqSnap, existingCitSnap] = await Promise.all([
        getDocs(collection(db, 'requests')),
        getDocs(collection(db, 'citizens')),
      ]);

      // Remove non-seed requests first, then upsert citizens, then upsert requests
      const cleanupBatch = writeBatch(db);
      let hasCleanup = false;
      for (const reqDoc of existingReqSnap.docs) {
        if (!seedRequestIds.has(reqDoc.id)) {
          cleanupBatch.delete(reqDoc.ref);
          hasCleanup = true;
        }
      }
      for (const citDoc of existingCitSnap.docs) {
        if (!seedCitizenIds.has(citDoc.id)) {
          cleanupBatch.delete(citDoc.ref);
          hasCleanup = true;
        }
      }
      if (hasCleanup) {
        await cleanupBatch.commit();
      }

      const citizenBatch = writeBatch(db);
      for (const c of citizens) {
        citizenBatch.set(doc(db, 'citizens', c.id), c);
      }
      await citizenBatch.commit();

      const requestBatch = writeBatch(db);
      for (const r of requests) {
        requestBatch.set(doc(db, 'requests', r.id), r);
      }
      await requestBatch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'citizens_and_requests_seed');
    }
  }

  public async registerCitizen(input: {
    firstName: string;
    middleName: string;
    lastName: string;
    birthDate: string;
    contactNumber: string;
    email: string;
    address: string;
    district: string;
    idType: string;
    idNumber: string;
  }): Promise<Citizen> {
    const staff = this._activeStaff;
    if (!staff || !staff.isActiveStaff()) {
      throw new Error('Active staff permissions required to register citizens.');
    }

    const id = `cit-${Date.now()}`;
    let maxSeq = 46;
    for (const c of this._citizens) {
      maxSeq = Math.max(maxSeq, this.extractTrailingSeq(c.citizenCode, maxSeq));
    }
    const citizenCode = `CIT-2026-${String(maxSeq + 1).padStart(4, '0')}`;

    const citizen = new Citizen({
      id,
      citizenCode,
      firstName: input.firstName,
      middleName: input.middleName,
      lastName: input.lastName,
      birthDate: input.birthDate,
      contactNumber: input.contactNumber,
      email: input.email,
      address: input.address,
      district: input.district,
      idType: input.idType,
      idNumber: input.idNumber,
      registeredAt: new Date().toISOString(),
      createdBy: staff.uid,
    });

    try {
      await setDoc(doc(db, 'citizens', id), citizen.toJSON());
      return citizen;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `citizens/${id}`);
    }
  }

  public async updateCitizenContact(
    citizenId: string,
    updates: {
      contactNumber: string;
      email: string;
      address: string;
      district: string;
    }
  ): Promise<Citizen> {
    const staff = this._activeStaff;
    if (!staff || !staff.isActiveStaff()) {
      throw new Error('Active staff permissions required to update citizen records.');
    }
    const existing = this.getCitizenById(citizenId);
    if (!existing) {
      throw new Error('Citizen record not found.');
    }

    const updated = Citizen.fromJSON(existing.toJSON());
    updated.updateContactDetails(updates);
    const dto = updated.toJSON();

    try {
      await updateDoc(doc(db, 'citizens', citizenId), {
        contactNumber: dto.contactNumber,
        email: dto.email,
        address: dto.address,
        district: dto.district,
      });
      return updated;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `citizens/${citizenId}`);
    }
  }

  public async deleteCitizen(citizenId: string): Promise<void> {
    const admin = this._activeStaff;
    if (!admin || !admin.isAdmin()) {
      throw new Error('Only an Administrator can delete citizen records.');
    }
    if (this.getRequestsByCitizen(citizenId).length > 0) {
      throw new Error(
        'Cannot delete citizen profile while service requests are linked to this record.'
      );
    }
    try {
      await deleteDoc(doc(db, 'citizens', citizenId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `citizens/${citizenId}`);
    }
  }

  public async createServiceRequest(input: {
    citizenId: string;
    serviceCode: string;
    purpose: string;
    notes: string;
    submittedRequirements: string[];
  }): Promise<ServiceRequest> {
    const staff = this._activeStaff;
    if (!staff || !staff.isActiveStaff()) {
      throw new Error('Active staff permissions required to submit requests.');
    }

    const citizen = this.getCitizenById(input.citizenId);
    if (!citizen) {
      throw new Error('Please select a valid registered citizen.');
    }
    const catalogItem = SERVICE_CATALOG.find((s) => s.code === input.serviceCode);
    if (!catalogItem) {
      throw new Error('Please select a valid service type.');
    }
    if (!input.purpose.trim()) {
      throw new Error('Purpose of request is required.');
    }

    const id = `req-${Date.now()}`;
    const now = new Date().toISOString();
    let maxReqSeq = 107;
    for (const r of this._requests) {
      maxReqSeq = Math.max(maxReqSeq, this.extractTrailingSeq(r.referenceNumber, maxReqSeq));
    }
    const referenceNumber = `REQ-2026-${String(maxReqSeq + 1).padStart(4, '0')}`;

    const request = new ServiceRequest({
      id,
      referenceNumber,
      citizenId: citizen.id,
      serviceCode: catalogItem.code,
      serviceName: catalogItem.name,
      category: catalogItem.category,
      purpose: input.purpose,
      status: RequestStatus.Pending,
      feeAmount: catalogItem.fee,
      submittedAt: now,
      updatedAt: now,
      assignedStaffId: staff.uid,
      notes: input.notes.trim(),
      submittedRequirements: input.submittedRequirements,
      statusHistory: [
        {
          status: RequestStatus.Pending,
          timestamp: now,
          officerId: staff.uid,
          officerName: staff.fullName,
          remarks: 'Service request submitted and queued for review.',
        },
      ],
      releaseRecord: null,
      createdBy: staff.uid,
    });

    try {
      await setDoc(doc(db, 'requests', id), request.toJSON());
      return request;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `requests/${id}`);
    }
  }

  public async transitionRequestStatus(
    requestId: string,
    nextStatus: RequestStatus,
    remarks: string,
    claimDetails?: { claimedBy: string; orNumber: string }
  ): Promise<ServiceRequest> {
    const staff = this._activeStaff;
    if (!staff || !staff.isActiveStaff()) {
      throw new Error('Active staff permissions required.');
    }
    const existingReq = this.getRequestById(requestId);
    if (!existingReq) {
      throw new Error('Service request record not found.');
    }

    // Clone via DTO so we validate before committing to Firestore
    const updatedReq = ServiceRequest.fromJSON(existingReq.toJSON());
    let releaseInfo:
      | { releaseNumber: string; claimedBy: string; orNumber: string }
      | undefined;

    if (nextStatus === RequestStatus.Released) {
      let maxRelSeq = 85;
      for (const r of this._requests) {
        if (r.releaseRecord?.releaseNumber) {
          maxRelSeq = Math.max(
            maxRelSeq,
            this.extractTrailingSeq(r.releaseRecord.releaseNumber, maxRelSeq)
          );
        }
      }
      const citizen = this.getCitizenById(updatedReq.citizenId);
      releaseInfo = {
        releaseNumber: `REL-2026-${String(maxRelSeq + 1).padStart(4, '0')}`,
        claimedBy:
          claimDetails?.claimedBy.trim() ||
          citizen?.getNaturalName() ||
          'Applicant',
        orNumber:
          updatedReq.feeAmount === 0
            ? 'EXEMPT'
            : claimDetails?.orNumber.trim() || this.getSuggestedNextOrNumber(),
      };
    }

    updatedReq.updateStatus(nextStatus, staff, remarks, releaseInfo);
    const dto = updatedReq.toJSON();

    try {
      await updateDoc(doc(db, 'requests', requestId), {
        status: dto.status,
        updatedAt: dto.updatedAt,
        assignedStaffId: dto.assignedStaffId,
        statusHistory: dto.statusHistory,
        releaseRecord: dto.releaseRecord,
      });
      return updatedReq;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `requests/${requestId}`);
    }
  }

  public async updateRequestNotes(
    requestId: string,
    notes: string
  ): Promise<void> {
    const staff = this._activeStaff;
    if (!staff || !staff.isActiveStaff()) {
      throw new Error('Active staff permissions required.');
    }
    try {
      await updateDoc(doc(db, 'requests', requestId), {
        notes: notes.trim().slice(0, 500),
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `requests/${requestId}`);
    }
  }

  public async deleteRequest(requestId: string): Promise<void> {
    const admin = this._activeStaff;
    if (!admin || !admin.isAdmin()) {
      throw new Error('Only an Administrator can delete service request records.');
    }
    try {
      await deleteDoc(doc(db, 'requests', requestId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `requests/${requestId}`);
    }
  }

  public async updateUserAccessByAdmin(
    targetUid: string,
    updates: {
      role: StaffRole;
      active: boolean;
      employeeCode: string;
      officeUnit: string;
    }
  ): Promise<void> {
    const admin = this._activeStaff;
    if (!admin || !admin.isAdmin()) {
      throw new Error('Only an Administrator can manage user roles and access.');
    }
    if (
      targetUid === admin.uid &&
      (updates.role !== StaffRole.Admin || !updates.active)
    ) {
      throw new Error(
        'You cannot demote or deactivate your own Administrator account while signed in.'
      );
    }
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        role: updates.role,
        active: updates.active,
        employeeCode: updates.employeeCode.trim().slice(0, 40),
        officeUnit: updates.officeUnit.trim().slice(0, 120) || 'Public Services Desk',
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  }
}
