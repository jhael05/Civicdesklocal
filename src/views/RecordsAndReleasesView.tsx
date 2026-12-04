import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Printer, Search, ShieldCheck, UserPlus, X } from 'lucide-react';
import { formatCurrency, formatDateTime, formatShortDate } from '../components/Formatters';
import { StatusLabel } from '../components/StatusLabel';
import { AgencyStaff } from '../models/AgencyStaff';
import { Citizen } from '../models/Citizen';
import { ServiceRequest } from '../models/ServiceRequest';
import { STAFF_ROLE_LABELS, StaffRole } from '../models/types';

interface RecordsAndReleasesViewProps {
  citizens: Citizen[];
  releaseLogs: ServiceRequest[];
  staffList: AgencyStaff[];
  activeStaff: AgencyStaff;
  getCitizen: (id: string) => Citizen | undefined;
  getRequestsByCitizen: (citizenId: string) => ServiceRequest[];
  onRegisterCitizen: (input: {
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
  }) => Promise<Citizen>;
  onUpdateUserAccess: (
    targetUid: string,
    updates: {
      role: StaffRole;
      active: boolean;
      employeeCode: string;
      officeUnit: string;
    }
  ) => Promise<void>;
  onInspectRequest: (requestId: string) => void;
}

const DISTRICTS = [
  'District 1 - Poblacion',
  'District 2 - San Roque',
  'District 3 - Santa Cruz',
  'District 4 - Maligaya',
  'District 5 - Bagong Silang',
];

const ID_TYPES = [
  'National ID',
  "Driver's License",
  'Passport',
  'UMID',
  'Postal ID',
  'Senior Citizen ID',
  "Voter's ID",
];

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm text-white bg-[#0A192F] border border-[#233554] rounded-md placeholder:text-slate-400 focus:outline-none focus:border-[#FACC15]';

export function RecordsAndReleasesView({
  citizens,
  releaseLogs,
  staffList,
  activeStaff,
  getCitizen,
  getRequestsByCitizen,
  onRegisterCitizen,
  onUpdateUserAccess,
  onInspectRequest,
}: RecordsAndReleasesViewProps) {
  const isAdmin = activeStaff.isAdmin();
  const [activeTab, setActiveTab] = useState<'directory' | 'releases' | 'admin'>(
    isAdmin && staffList.some((s) => s.role === StaffRole.Pending) ? 'admin' : 'directory'
  );
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [releaseQuery, setReleaseQuery] = useState('');
  const [selectedCitizenId, setSelectedCitizenId] = useState<string | null>(
    citizens[0]?.id || null
  );
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [slipRequest, setSlipRequest] = useState<ServiceRequest | null>(null);

  // Admin role editor modal state
  const [editingStaff, setEditingStaff] = useState<AgencyStaff | null>(null);
  const [editRole, setEditRole] = useState<StaffRole>(StaffRole.Officer);
  const [editActive, setEditActive] = useState(true);
  const [editEmpCode, setEditEmpCode] = useState('');
  const [editOfficeUnit, setEditOfficeUnit] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [savingRole, setSavingRole] = useState(false);

  // Citizen registration form fields
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('1990-01-15');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState(DISTRICTS[0]);
  const [idType, setIdType] = useState(ID_TYPES[0]);
  const [idNumber, setIdNumber] = useState('');
  const [regError, setRegError] = useState<string | null>(null);

  const filteredCitizens = useMemo(() => {
    const q = directoryQuery.trim();
    if (!q) return citizens;
    return citizens.filter((c) => c.matchesQuery(q));
  }, [citizens, directoryQuery]);

  const filteredReleases = useMemo(() => {
    const q = releaseQuery.trim().toLowerCase();
    if (!q) return releaseLogs;
    return releaseLogs.filter((req) => {
      const citizen = getCitizen(req.citizenId);
      const rel = req.releaseRecord;
      return (
        req.referenceNumber.toLowerCase().includes(q) ||
        req.serviceName.toLowerCase().includes(q) ||
        (rel && rel.releaseNumber.toLowerCase().includes(q)) ||
        (rel && rel.claimedBy.toLowerCase().includes(q)) ||
        (rel && rel.orNumber.toLowerCase().includes(q)) ||
        (citizen && citizen.getFullName().toLowerCase().includes(q))
      );
    });
  }, [releaseLogs, releaseQuery, getCitizen]);

  const selectedCitizen = useMemo(
    () =>
      citizens.find((c) => c.id === selectedCitizenId) ||
      filteredCitizens[0] ||
      null,
    [citizens, selectedCitizenId, filteredCitizens]
  );

  const citizenRequests = useMemo(
    () => (selectedCitizen ? getRequestsByCitizen(selectedCitizen.id) : []),
    [selectedCitizen, getRequestsByCitizen]
  );

  const pendingCount = useMemo(
    () => staffList.filter((s) => s.role === StaffRole.Pending).length,
    [staffList]
  );

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    try {
      const created = await onRegisterCitizen({
        firstName,
        middleName,
        lastName,
        birthDate,
        contactNumber,
        email,
        address,
        district,
        idType,
        idNumber,
      });
      setSelectedCitizenId(created.id);
      setShowRegisterModal(false);
      setFirstName('');
      setMiddleName('');
      setLastName('');
      setContactNumber('');
      setEmail('');
      setAddress('');
      setIdNumber('');
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Unable to register citizen.');
    }
  };

  const openRoleEditor = (staff: AgencyStaff) => {
    setEditingStaff(staff);
    setEditRole(
      staff.role === StaffRole.Pending ? StaffRole.Officer : staff.role
    );
    setEditActive(staff.role === StaffRole.Pending ? true : staff.active);
    setEditEmpCode(staff.employeeCode || `EMP-${String(staffList.length + 10).padStart(4, '0')}`);
    setEditOfficeUnit(
      staff.officeUnit && staff.officeUnit !== 'Awaiting Role Assignment'
        ? staff.officeUnit
        : 'Frontline Public Services'
    );
    setAdminError(null);
  };

  const handleRoleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    setAdminError(null);
    setSavingRole(true);
    try {
      await onUpdateUserAccess(editingStaff.uid, {
        role: editRole,
        active: editRole === StaffRole.Pending ? false : editActive,
        employeeCode: editEmpCode,
        officeUnit: editOfficeUnit,
      });
      setEditingStaff(null);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to update user access.');
    } finally {
      setSavingRole(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Header & Tab Switcher */}
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            {isAdmin ? 'Records, Releases & Admin Control' : 'Records & Official Releases'}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Browse registered citizens, inspect official release logs, and manage Google-authenticated staff access.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center p-1 bg-[#112240] border border-[#233554] rounded-md self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
              activeTab === 'directory'
                ? 'bg-[#FACC15] text-[#0A192F]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Citizen Directory ({citizens.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('releases')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
              activeTab === 'releases'
                ? 'bg-[#FACC15] text-[#0A192F]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Release Logs ({releaseLogs.length})
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-[#FACC15] text-[#0A192F]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>Admin Control ({staffList.length})</span>
              {pendingCount > 0 && (
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                    activeTab === 'admin'
                      ? 'bg-[#0A192F] text-[#FACC15]'
                      : 'bg-[#FACC15] text-[#0A192F]'
                  }`}
                >
                  {pendingCount} pending
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: CITIZEN DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="no-print space-y-4">
          <div className="bg-[#112240] border border-[#233554] rounded-md p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={directoryQuery}
                onChange={(e) => setDirectoryQuery(e.target.value)}
                placeholder="Search by citizen name, ID code (CIT-2026-...), district, or contact..."
                aria-label="Search citizen directory"
                className={`${INPUT_CLASS} pl-9`}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Register Citizen</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 bg-[#112240] border border-[#233554] rounded-md overflow-hidden">
              {filteredCitizens.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-medium text-white">
                    No matching citizen records.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDirectoryQuery('')}
                    className="mt-3 px-3 py-1.5 text-xs font-medium text-white bg-[#173054] border border-[#233554] hover:bg-[#1E3A5F] rounded-md"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#233554] bg-[#0A192F]/50 text-[12px] font-semibold text-slate-300">
                        <th className="py-2.5 px-4 whitespace-nowrap">Citizen ID</th>
                        <th className="py-2.5 px-4">Full Name & District</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Contact</th>
                        <th className="py-2.5 px-4 text-right whitespace-nowrap">Requests</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#233554] text-sm">
                      {filteredCitizens.map((citizen) => {
                        const reqCount = getRequestsByCitizen(citizen.id).length;
                        const isSelected = selectedCitizen?.id === citizen.id;
                        return (
                          <tr
                            key={citizen.id}
                            onClick={() => setSelectedCitizenId(citizen.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-[#1D3557]' : 'hover:bg-[#173054]/60'
                            }`}
                          >
                            <td className="py-3 px-4 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                              {citizen.citizenCode}
                            </td>
                            <td className="py-3 px-4 min-w-[180px]">
                              <p className="font-medium text-white text-[13px]">
                                {citizen.getFullName()}
                              </p>
                              <p className="text-xs text-slate-300 mt-0.5">
                                {citizen.district}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                              {citizen.contactNumber}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-200 text-right tabular-nums whitespace-nowrap">
                              {reqCount}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Citizen Profile & Linked Requests */}
            <aside className="lg:col-span-5 bg-[#112240] border border-[#233554] rounded-md p-5 space-y-5">
              {!selectedCitizen ? (
                <p className="text-sm text-slate-300 py-6 text-center">
                  Select a citizen record to inspect profile details.
                </p>
              ) : (
                <>
                  <div className="pb-4 border-b border-[#233554]">
                    <p className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                      {selectedCitizen.citizenCode}
                    </p>
                    <h2 className="font-display text-lg font-bold text-white mt-0.5">
                      {selectedCitizen.getFullName()}
                    </h2>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Registered {formatShortDate(selectedCitizen.registeredAt)}
                    </p>
                  </div>

                  <dl className="space-y-2.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Birth Date</dt>
                      <dd className="font-mono text-white tabular-nums">
                        {formatShortDate(selectedCitizen.birthDate)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Contact No.</dt>
                      <dd className="font-mono text-white tabular-nums">
                        {selectedCitizen.contactNumber}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Email</dt>
                      <dd className="text-white">{selectedCitizen.email || '—'}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Address</dt>
                      <dd className="text-white text-right">
                        {selectedCitizen.getFormattedAddress()}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Presented ID</dt>
                      <dd className="text-white text-right">
                        {selectedCitizen.idType} ·{' '}
                        <span className="font-mono tabular-nums">
                          {selectedCitizen.idNumber}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-4 border-t border-[#233554]">
                    <h3 className="text-xs font-semibold text-white mb-3">
                      Service Request History ({citizenRequests.length})
                    </h3>
                    {citizenRequests.length === 0 ? (
                      <p className="text-xs text-slate-300">
                        No applications filed under this citizen profile yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#233554] border border-[#233554] rounded bg-[#0A192F]">
                        {citizenRequests.map((req) => (
                          <div
                            key={req.id}
                            className="p-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                                {req.referenceNumber}
                              </p>
                              <p className="text-xs text-white truncate">
                                {req.serviceName}
                              </p>
                              <div className="mt-1">
                                <StatusLabel status={req.status} compact />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onInspectRequest(req.id)}
                              className="px-2.5 py-1 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded whitespace-nowrap shrink-0"
                            >
                              Open
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: OFFICIAL RELEASE LOGS */}
      {activeTab === 'releases' && (
        <div className="no-print space-y-4">
          <div className="bg-[#112240] border border-[#233554] rounded-md p-4">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={releaseQuery}
                onChange={(e) => setReleaseQuery(e.target.value)}
                placeholder="Search by Release No. (REL-2026-...), Reference No., claimant, or OR number..."
                aria-label="Search release logs"
                className={`${INPUT_CLASS} pl-9`}
              />
            </div>
          </div>

          <section className="bg-[#112240] border border-[#233554] rounded-md overflow-hidden">
            {filteredReleases.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-white">
                  No official release entries found.
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Approved requests marked as Released will appear in this permanent log.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#233554] bg-[#0A192F]/50 text-[12px] font-semibold text-slate-300">
                      <th className="py-2.5 px-4 whitespace-nowrap">Release No.</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Reference No.</th>
                      <th className="py-2.5 px-4">Document & Applicant</th>
                      <th className="py-2.5 px-4">Claimed By</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">OR No.</th>
                      <th className="py-2.5 px-4 whitespace-nowrap text-right">Released On</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Slip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#233554] text-sm">
                    {filteredReleases.map((req) => {
                      const rel = req.releaseRecord!;
                      const citizen = getCitizen(req.citizenId);
                      return (
                        <tr key={req.id} className="hover:bg-[#173054]/60 transition-colors">
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                            {rel.releaseNumber}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                            {req.referenceNumber}
                          </td>
                          <td className="py-3 px-4 min-w-[200px]">
                            <p className="font-medium text-white text-[13px]">
                              {req.serviceName}
                            </p>
                            <p className="text-xs text-slate-300 mt-0.5">
                              {citizen ? citizen.getFullName() : 'Unknown'}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-200 whitespace-nowrap">
                            {rel.claimedBy}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                            {rel.orNumber}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-300 text-right tabular-nums whitespace-nowrap">
                            {formatShortDate(rel.releasedAt)}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSlipRequest(req)}
                              className="px-2.5 py-1 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded transition-colors"
                            >
                              View Slip
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: ADMIN CONTROL PANEL (Admin Only) */}
      {activeTab === 'admin' && isAdmin && (
        <div className="no-print space-y-4">
          <div className="bg-[#112240] border border-[#233554] rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Administrator Role & Access Control
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Any Google user who signs in is placed in Pending Approval until an Administrator assigns their role and activates their account.
                </p>
              </div>
            </div>
          </div>

          <section className="bg-[#112240] border border-[#233554] rounded-md overflow-hidden">
            {staffList.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-white">
                  No Google accounts found yet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#233554] bg-[#0A192F]/50 text-[12px] font-semibold text-slate-300">
                      <th className="py-2.5 px-4">Google Account</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Employee Code</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Assigned Role</th>
                      <th className="py-2.5 px-4">Office Unit</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#233554] text-sm">
                    {staffList.map((staff) => (
                      <tr key={staff.uid} className="hover:bg-[#173054]/60 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            {staff.photoURL ? (
                              <img
                                src={staff.photoURL}
                                alt={staff.displayName}
                                referrerPolicy="no-referrer"
                                className="w-7 h-7 rounded object-cover border border-[#233554] shrink-0"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded bg-[#0A192F] border border-[#233554] text-[#FACC15] flex items-center justify-center text-xs font-bold shrink-0">
                                {staff.displayName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-white text-[13px]">
                                {staff.displayName}
                              </p>
                              <p className="text-xs text-slate-300">{staff.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                          {staff.employeeCode || '—'}
                        </td>
                        <td className="py-3 px-4 text-xs whitespace-nowrap">
                          <span
                            className={`font-semibold ${
                              staff.role === StaffRole.Admin
                                ? 'text-[#FACC15]'
                                : staff.role === StaffRole.Pending
                                ? 'text-amber-300'
                                : 'text-white'
                            }`}
                          >
                            {STAFF_ROLE_LABELS[staff.role]}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-300">
                          {staff.officeUnit}
                        </td>
                        <td className="py-3 px-4 text-xs whitespace-nowrap">
                          <span
                            className={`font-medium ${
                              staff.active ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {staff.active ? 'Active' : 'Pending / Suspended'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openRoleEditor(staff)}
                            className="px-3 py-1 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded transition-colors"
                          >
                            Manage Access
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Modal: Register New Citizen */}
      {showRegisterModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040C18]/75">
          <div className="bg-[#112240] border border-[#233554] rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#233554]">
              <h2 className="font-display text-lg font-bold text-white">
                Register Citizen Profile
              </h2>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                aria-label="Close registration form"
                className="p-1.5 text-slate-300 hover:bg-[#173054] rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {regError && (
              <div className="mt-4 p-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded">
                {regError}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Middle Name
                </label>
                <input
                  type="text"
                  value={middleName}
                  onChange={(e) => setMiddleName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Birth Date
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Contact Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="09XX-XXX-XXXX"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Street / House Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  District
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Valid ID Type
                </label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {ID_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  ID Reference Number *
                </label>
                <input
                  type="text"
                  required
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-3 pt-3 border-t border-[#233554] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#173054] border border-[#233554] hover:bg-[#1E3A5F] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded-md"
                >
                  Save Citizen Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Admin Role & Access Editor */}
      {editingStaff && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040C18]/75">
          <div className="bg-[#112240] border border-[#233554] rounded-md w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#233554]">
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  Manage Staff Access
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">{editingStaff.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                aria-label="Close access modal"
                className="p-1.5 text-slate-300 hover:bg-[#173054] rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {adminError && (
              <div className="mt-4 p-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded">
                {adminError}
              </div>
            )}

            <form onSubmit={handleRoleSave} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Assigned Role
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as StaffRole)}
                  className={INPUT_CLASS}
                >
                  <option value={StaffRole.Admin}>Administrator (Full Control)</option>
                  <option value={StaffRole.Officer}>Processing Officer (Review, Approve, Release)</option>
                  <option value={StaffRole.Clerk}>Records Clerk (Intake & Release)</option>
                  <option value={StaffRole.Pending}>Pending Approval (No Access)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Employee Code
                </label>
                <input
                  type="text"
                  value={editEmpCode}
                  onChange={(e) => setEditEmpCode(e.target.value)}
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Assigned Office Unit
                </label>
                <input
                  type="text"
                  value={editOfficeUnit}
                  onChange={(e) => setEditOfficeUnit(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              {editRole !== StaffRole.Pending && (
                <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={editActive}
                    onChange={(e) => setEditActive(e.target.checked)}
                    disabled={editingStaff.uid === activeStaff.uid}
                    className="w-4 h-4 rounded border-[#233554] bg-[#0A192F] accent-[#FACC15]"
                  />
                  <span>Account Active (permitted to access agency records)</span>
                </label>
              )}

              <div className="pt-3 border-t border-[#233554] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#173054] border border-[#233554] hover:bg-[#1E3A5F] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRole}
                  className="px-4 py-2 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-md"
                >
                  {savingRole ? 'Saving...' : 'Save Role & Access'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal / Printable Slip: Official Document Release Acknowledgement */}
      {slipRequest && slipRequest.releaseRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040C18]/75 print:static print:bg-white print:p-0">
          <div className="bg-white text-slate-900 border border-slate-200 rounded-md w-full max-w-lg p-6 print:border-0 print:max-w-none">
            <div className="flex items-start justify-between pb-4 border-b border-slate-300">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  OFFICE OF PUBLIC SERVICES & CIVIL RECORDS
                </p>
                <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                  Official Release Acknowledgement Slip
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSlipRequest(null)}
                aria-label="Close release slip"
                className="no-print p-1.5 text-slate-500 hover:bg-slate-100 rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Release Control No.</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {slipRequest.releaseRecord.releaseNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Application Reference</dt>
                <dd className="font-mono text-slate-900 tabular-nums">
                  {slipRequest.referenceNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Document / Service</dt>
                <dd className="font-medium text-slate-900 text-right">
                  {slipRequest.serviceName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Applicant</dt>
                <dd className="text-slate-900 text-right">
                  {getCitizen(slipRequest.citizenId)?.getFullName() || 'Registered Applicant'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Official Receipt (OR) No.</dt>
                <dd className="font-mono text-slate-900 tabular-nums">
                  {slipRequest.releaseRecord.orNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Fee Assessed</dt>
                <dd className="font-mono text-slate-900 tabular-nums">
                  {formatCurrency(slipRequest.feeAmount)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-slate-200">
                <dt className="text-slate-500">Claimed By</dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {slipRequest.releaseRecord.claimedBy}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Releasing Officer</dt>
                <dd className="text-slate-900 text-right">
                  {slipRequest.releaseRecord.releasedByName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Date & Time Released</dt>
                <dd className="font-mono text-slate-900 tabular-nums text-right">
                  {formatDateTime(slipRequest.releaseRecord.releasedAt)}
                </dd>
              </div>
            </dl>

            <div className="no-print mt-6 pt-4 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSlipRequest(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded-md"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
