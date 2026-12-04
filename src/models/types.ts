export enum RequestStatus {
  Pending = 'Pending',
  UnderReview = 'Under Review',
  Approved = 'Approved',
  Released = 'Released',
}

export enum ServiceCategory {
  Certification = 'Certification',
  Clearance = 'Clearance',
  Permit = 'Permit',
  OfficialRecord = 'Official Record',
}

export enum StaffRole {
  Admin = 'admin',
  Officer = 'officer',
  Clerk = 'clerk',
  Pending = 'pending',
}

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  [StaffRole.Admin]: 'Administrator',
  [StaffRole.Officer]: 'Processing Officer',
  [StaffRole.Clerk]: 'Records Clerk',
  [StaffRole.Pending]: 'Pending Approval',
};

export interface ServiceCatalogItem {
  code: string;
  name: string;
  category: ServiceCategory;
  fee: number;
  processingDays: number;
  requirements: string[];
}

export interface StatusLogEntry {
  status: RequestStatus;
  timestamp: string;
  officerId: string;
  officerName: string;
  remarks: string;
}

export interface ReleaseRecord {
  releaseNumber: string;
  releasedAt: string;
  releasedById: string;
  releasedByName: string;
  claimedBy: string;
  orNumber: string;
}

export interface CitizenDTO {
  id: string;
  citizenCode: string;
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
  registeredAt: string;
  createdBy: string;
}

export interface AgencyStaffDTO {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  employeeCode?: string;
  role: StaffRole;
  officeUnit: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRequestDTO {
  id: string;
  referenceNumber: string;
  citizenId: string;
  serviceCode: string;
  serviceName: string;
  category: ServiceCategory;
  purpose: string;
  status: RequestStatus;
  feeAmount: number;
  submittedAt: string;
  updatedAt: string;
  assignedStaffId: string;
  notes: string;
  submittedRequirements: string[];
  statusHistory: StatusLogEntry[];
  releaseRecord: ReleaseRecord | null;
  createdBy: string;
}

export interface AgencySummary {
  totalRequests: number;
  activeRequests: number;
  pendingCount: number;
  underReviewCount: number;
  approvedCount: number;
  releasedCount: number;
  registeredCitizens: number;
  totalCollectedFees: number;
  byCategory: Record<ServiceCategory, number>;
}

export interface RequestFilterCriteria {
  query?: string;
  status?: RequestStatus | 'ALL';
  category?: ServiceCategory | 'ALL';
}

export const SERVICE_CATALOG: ServiceCatalogItem[] = [
  {
    code: 'SRV-CERT-RES',
    name: 'Certificate of Residency',
    category: ServiceCategory.Certification,
    fee: 50,
    processingDays: 1,
    requirements: ['Valid Government ID', 'Proof of Billing or Lease Contract'],
  },
  {
    code: 'SRV-CERT-IND',
    name: 'Certificate of Indigency',
    category: ServiceCategory.Certification,
    fee: 0,
    processingDays: 1,
    requirements: ['Valid Government ID', 'Endorsement Slip from District Office'],
  },
  {
    code: 'SRV-CLR-GEN',
    name: 'Municipal Good Standing Clearance',
    category: ServiceCategory.Clearance,
    fee: 100,
    processingDays: 2,
    requirements: ['Valid Government ID', 'Community Tax Certificate (Cedula)', '1x1 ID Photo'],
  },
  {
    code: 'SRV-CLR-TAX',
    name: 'Real Property Tax Clearance',
    category: ServiceCategory.Clearance,
    fee: 150,
    processingDays: 2,
    requirements: ['Tax Declaration Copy', 'Latest Official Tax Receipt', 'Owner Valid ID'],
  },
  {
    code: 'SRV-PRM-BUS',
    name: 'Business Permit Renewal',
    category: ServiceCategory.Permit,
    fee: 850,
    processingDays: 3,
    requirements: ['Previous Business Permit', 'Sanitary Clearance', 'Fire Safety Certificate'],
  },
  {
    code: 'SRV-PRM-SAN',
    name: 'Sanitary & Health Permit',
    category: ServiceCategory.Permit,
    fee: 300,
    processingDays: 2,
    requirements: ['Health Card of Personnel', 'Water Analysis Result', 'Lease or Title Copy'],
  },
  {
    code: 'SRV-REC-BIR',
    name: 'Certified True Copy of Birth Record',
    category: ServiceCategory.OfficialRecord,
    fee: 120,
    processingDays: 2,
    requirements: ['Requestor Valid ID', 'Authorization Letter (if representative)'],
  },
  {
    code: 'SRV-REC-MAR',
    name: 'Certified True Copy of Marriage Record',
    category: ServiceCategory.OfficialRecord,
    fee: 120,
    processingDays: 2,
    requirements: ['Spouse or Representative ID', 'Registry Reference Details'],
  },
];
