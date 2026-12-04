export interface DirtyDozenCase {
  id: number;
  description: string;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  { id: 1, description: 'Unauthenticated read on /citizens/cit-1', expectedResult: 'PERMISSION_DENIED' },
  { id: 2, description: 'Unverified email spoofing admin on /users/u1', expectedResult: 'PERMISSION_DENIED' },
  { id: 3, description: 'Self-assigning role: admin on user creation', expectedResult: 'PERMISSION_DENIED' },
  { id: 4, description: 'Updating own active or role field in /users/{uid}', expectedResult: 'PERMISSION_DENIED' },
  { id: 5, description: 'Pending user reading citizen PII', expectedResult: 'PERMISSION_DENIED' },
  { id: 6, description: 'Pending user creating a service request', expectedResult: 'PERMISSION_DENIED' },
  { id: 7, description: 'Shadow field injection on /citizens/{id}', expectedResult: 'PERMISSION_DENIED' },
  { id: 8, description: 'Oversized/invalid document ID on /citizens/{id}', expectedResult: 'PERMISSION_DENIED' },
  { id: 9, description: 'Records Clerk updating request status to Approved', expectedResult: 'PERMISSION_DENIED' },
  { id: 10, description: 'Mutating immutable createdBy or referenceNumber', expectedResult: 'PERMISSION_DENIED' },
  { id: 11, description: 'Non-admin mutating terminal Released request', expectedResult: 'PERMISSION_DENIED' },
  { id: 12, description: 'Creating request with non-existent citizenId', expectedResult: 'PERMISSION_DENIED' },
];
