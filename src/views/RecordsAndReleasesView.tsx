import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FolderArchive, Pencil, Printer, Search, ShieldCheck, Trash2, UserPlus, X } from 'lucide-react';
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
  activeTab: 'directory' | 'releases' | 'admin';
  onTabChange: (tab: 'directory' | 'releases' | 'admin') => void;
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
  onUpdateCitizen: (
    citizenId: string,
    updates: {
      contactNumber: string;
      email: string;
      address: string;
      district: string;
    }
  ) => Promise<Citizen>;
  onDeleteCitizen: (citizenId: string) => Promise<void>;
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
  'w-full px-3 py-2 text-xs sm:text-sm text-white bg-[#050E1D] border border-[#1C345E] rounded-[2px] placeholder:text-slate-400 focus:outline-none focus:border-[#FACC15] transition-colors';

export function RecordsAndReleasesView({
  citizens,
  releaseLogs,
  staffList,
  activeStaff,
  activeTab,
  onTabChange,
  getCitizen,
  getRequestsByCitizen,
  onRegisterCitizen,
  onUpdateCitizen,
  onDeleteCitizen,
  onUpdateUserAccess,
  onInspectRequest,
}: RecordsAndReleasesViewProps) {
  const citizenDetailRef = useRef<HTMLElement | null>(null);
  const isAdmin = activeStaff.isAdmin();
  const effectiveTab = activeTab === 'admin' && !isAdmin ? 'directory' : activeTab;

  const [directoryQuery, setDirectoryQuery] = useState('');
  const [releaseQuery, setReleaseQuery] = useState('');
  const [adminQuery, setAdminQuery] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState<'ALL' | 'PENDING' | 'ACTIVE'>('ALL');
  const [selectedCitizenId, setSelectedCitizenId] = useState<string | null>(
    citizens[0]?.id || null
  );
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [slipRequest, setSlipRequest] = useState<ServiceRequest | null>(null);

  // Edit / Delete citizen state
  const [editingCitizen, setEditingCitizen] = useState<Citizen | null>(null);
  const [editContact, setEditContact] = useState('');
  const [editCitizenEmail, setEditCitizenEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editDistrict, setEditDistrict] = useState(DISTRICTS[0]);
  const [editCitizenError, setEditCitizenError] = useState<string | null>(null);
  const [savingCitizen, setSavingCitizen] = useState(false);
  const [confirmDeleteCitizen, setConfirmDeleteCitizen] = useState(false);
  const [deleteCitizenError, setDeleteCitizenError] = useState<string | null>(null);

  // Admin role editor modal state
  const [editingStaff, setEditingStaff] = useState<AgencyStaff | null>(null);
  const [editRole, setEditRole] = useState<StaffRole>(StaffRole.Officer);
  const [editActive, setEditActive] = useState(true);
  const [editEmpCode, setEditEmpCode] = useState('');
  const [editOfficeUnit, setEditOfficeUnit] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminActionError, setAdminActionError] = useState<string | null>(null);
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

  const adminStats = useMemo(() => {
    const activeCount = staffList.filter((s) => s.isActiveStaff()).length;
    const adminsCount = staffList.filter((s) => s.isAdmin()).length;
    return {
      total: staffList.length,
      activeCount,
      pendingCount,
      adminsCount,
    };
  }, [staffList, pendingCount]);

  const filteredStaff = useMemo(() => {
    const q = adminQuery.trim().toLowerCase();
    return staffList.filter((s) => {
      if (adminStatusFilter === 'PENDING' && s.role !== StaffRole.Pending) return false;
      if (adminStatusFilter === 'ACTIVE' && !s.isActiveStaff()) return false;
      if (!q) return true;
      return (
        s.displayName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.employeeCode.toLowerCase().includes(q) ||
        s.officeUnit.toLowerCase().includes(q) ||
        s.getRoleLabel().toLowerCase().includes(q)
      );
    });
  }, [staffList, adminQuery, adminStatusFilter]);

  const handleSelectCitizen = (citizenId: string) => {
    setSelectedCitizenId(citizenId);
    setConfirmDeleteCitizen(false);
    setDeleteCitizenError(null);
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        citizenDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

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

  const openEditCitizen = (citizen: Citizen) => {
    setEditingCitizen(citizen);
    setEditContact(citizen.contactNumber);
    setEditCitizenEmail(citizen.email);
    setEditAddress(citizen.address);
    setEditDistrict(citizen.district);
    setEditCitizenError(null);
  };

  const handleSaveCitizenEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCitizen) return;
    setEditCitizenError(null);
    setSavingCitizen(true);
    try {
      await onUpdateCitizen(editingCitizen.id, {
        contactNumber: editContact,
        email: editCitizenEmail,
        address: editAddress,
        district: editDistrict,
      });
      setEditingCitizen(null);
    } catch (err) {
      setEditCitizenError(err instanceof Error ? err.message : 'Unable to update citizen.');
    } finally {
      setSavingCitizen(false);
    }
  };

  const handleConfirmDeleteCitizen = async () => {
    if (!selectedCitizen) return;
    setDeleteCitizenError(null);
    try {
      await onDeleteCitizen(selectedCitizen.id);
      setConfirmDeleteCitizen(false);
      setSelectedCitizenId(null);
    } catch (err) {
      setDeleteCitizenError(err instanceof Error ? err.message : 'Unable to delete citizen.');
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

  const handleQuickApprove = async (staff: AgencyStaff, role: StaffRole) => {
    setAdminActionError(null);
    try {
      await onUpdateUserAccess(staff.uid, {
        role,
        active: true,
        employeeCode: staff.employeeCode || `EMP-${String(staffList.length + 10).padStart(4, '0')}`,
        officeUnit:
          staff.officeUnit && staff.officeUnit !== 'Awaiting Role Assignment'
            ? staff.officeUnit
            : role === StaffRole.Officer
            ? 'Clearances & Permits Division'
            : 'Frontline Receiving Desk',
      });
    } catch (err) {
      setAdminActionError(err instanceof Error ? err.message : 'Unable to approve staff.');
    }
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
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Editorial Header & Institutional Tab Rail */}
      <header className="no-print pb-4 border-b border-[#1C345E] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FACC15]">
            <FolderArchive className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Civil Registry &amp; Authority Control</span>
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white tracking-tight mt-1">
            {isAdmin ? 'Records, Releases & Admin Control' : 'Records & Official Releases'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Browse registered citizens, inspect official release logs, and manage Google-authenticated staff access.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center p-1 bg-[#071326] border border-[#1C345E] rounded-[2px] self-start lg:self-auto">
          {(
            [
              { code: '01', id: 'directory' as const, label: `Citizen Registry (${citizens.length})` },
              { code: '02', id: 'releases' as const, label: `Release Log (${releaseLogs.length})` },
              ...(isAdmin
                ? [
                    {
                      code: '03',
                      id: 'admin' as const,
                      label: `Admin Access (${staffList.length})`,
                      badge: pendingCount,
                    },
                  ]
                : []),
            ] as { code: string; id: 'directory' | 'releases' | 'admin'; label: string; badge?: number }[]
          ).map((tab) => {
            const active = effectiveTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-[2px] transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  active ? 'text-[#050E1D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="records-main-tab"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 bg-[#FACC15] rounded-[2px]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative z-10 font-mono text-[10px] ${
                    active ? 'text-[#050E1D]/70' : 'text-slate-500'
                  }`}
                >
                  {tab.code}
                </span>
                <span className="relative z-10">{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`relative z-10 font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] tabular-nums ${
                      active
                        ? 'bg-[#050E1D] text-[#FACC15]'
                        : 'bg-[#FACC15] text-[#050E1D]'
                    }`}
                  >
                    {tab.badge} pending
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB 1: CITIZEN DIRECTORY */}
      {effectiveTab === 'directory' && (
        <div className="no-print space-y-5">
          <div className="bg-[#071326] border border-[#1C345E] rounded-[2px] p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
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
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowRegisterModal(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Register Citizen</span>
            </motion.button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
              {filteredCitizens.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="font-serif text-base font-semibold text-white">
                    No matching citizen records.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setDirectoryQuery('')}
                    className="mt-3 px-3.5 py-1.5 text-xs font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px]"
                  >
                    Clear Search
                  </motion.button>
                </div>
              ) : (
                <>
                  {/* Mobile Cards (< md) */}
                  <div className="md:hidden divide-y divide-[#1C345E]">
                    {filteredCitizens.map((citizen) => {
                      const reqCount = getRequestsByCitizen(citizen.id).length;
                      const isSelected = selectedCitizen?.id === citizen.id;
                      return (
                        <button
                          key={citizen.id}
                          type="button"
                          onClick={() => handleSelectCitizen(citizen.id)}
                          className={`w-full text-left p-4 space-y-1.5 transition-colors border-l-2 ${
                            isSelected
                              ? 'bg-[#0F2242] border-l-[#FACC15]'
                              : 'border-l-transparent hover:bg-[#09172E]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                              {citizen.citizenCode}
                            </span>
                            <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                              {reqCount} {reqCount === 1 ? 'request' : 'requests'}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-white">
                            {citizen.getFullName()}
                          </p>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                            <span className="truncate">{citizen.district}</span>
                            <span className="font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
                              {citizen.contactNumber}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Desktop / Tablet Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#1C345E] bg-[#050E1D]/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          <th className="py-3 px-4 whitespace-nowrap">Citizen ID</th>
                          <th className="py-3 px-4">Full Name &amp; District</th>
                          <th className="py-3 px-4 whitespace-nowrap">Contact</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Requests</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1C345E] text-sm">
                        {filteredCitizens.map((citizen) => {
                          const reqCount = getRequestsByCitizen(citizen.id).length;
                          const isSelected = selectedCitizen?.id === citizen.id;
                          return (
                            <tr
                              key={citizen.id}
                              onClick={() => handleSelectCitizen(citizen.id)}
                              className={`cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-[#0F2242] shadow-[inset_3px_0_0_#FACC15]'
                                  : 'hover:bg-[#09172E]'
                              }`}
                            >
                              <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                                {citizen.citizenCode}
                              </td>
                              <td className="py-3.5 px-4 min-w-[180px]">
                                <p className="font-semibold text-white text-[13px]">
                                  {citizen.getFullName()}
                                </p>
                                <p className="text-xs text-slate-300 mt-0.5">
                                  {citizen.district}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                                {citizen.contactNumber}
                              </td>
                              <td className="py-3.5 px-4 font-mono text-xs text-slate-200 text-right tabular-nums whitespace-nowrap">
                                {reqCount}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>

            {/* Citizen Profile Folio & Linked Requests */}
            <aside
              ref={citizenDetailRef}
              className="lg:col-span-5 bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] p-4 sm:p-6 space-y-5 scroll-mt-20 lg:sticky lg:top-24"
            >
              {!selectedCitizen ? (
                <p className="text-sm text-slate-300 py-8 text-center">
                  Select a citizen record to inspect profile details.
                </p>
              ) : (
                <>
                  <div className="pb-4 border-b border-[#1C345E] flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                        RECORD // {selectedCitizen.citizenCode}
                      </p>
                      <h2 className="font-serif text-xl font-semibold text-white mt-1">
                        {selectedCitizen.getFullName()}
                      </h2>
                      <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                        Registered {formatShortDate(selectedCitizen.registeredAt)}
                      </p>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => openEditCitizen(selectedCitizen)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors shrink-0"
                    >
                      <Pencil className="w-3 h-3 text-[#FACC15]" aria-hidden="true" />
                      <span>Edit Info</span>
                    </motion.button>
                  </div>

                  <dl className="space-y-2.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                        Birth Date
                      </dt>
                      <dd className="font-mono text-white tabular-nums">
                        {formatShortDate(selectedCitizen.birthDate)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                        Contact No.
                      </dt>
                      <dd className="font-mono text-white tabular-nums">
                        {selectedCitizen.contactNumber}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                        Email
                      </dt>
                      <dd className="text-white text-right break-all">
                        {selectedCitizen.email || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                        Address
                      </dt>
                      <dd className="text-white text-right">
                        {selectedCitizen.getFormattedAddress()}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                        Presented ID
                      </dt>
                      <dd className="text-white text-right">
                        {selectedCitizen.idType} ·{' '}
                        <span className="font-mono text-[#FACC15] tabular-nums">
                          {selectedCitizen.idNumber}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-4 border-t border-[#1C345E]">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider font-semibold text-white mb-3">
                      Service Request History ({citizenRequests.length})
                    </h3>
                    {citizenRequests.length === 0 ? (
                      <p className="text-xs text-slate-300">
                        No applications filed under this citizen profile yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#1C345E] border border-[#1C345E] rounded-[2px] bg-[#050E1D]">
                        {citizenRequests.map((req) => (
                          <div
                            key={req.id}
                            className="p-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                                {req.referenceNumber}
                              </p>
                              <p className="text-xs text-white truncate mt-0.5">
                                {req.serviceName}
                              </p>
                              <div className="mt-1.5">
                                <StatusLabel status={req.status} compact />
                              </div>
                            </div>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => onInspectRequest(req.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] whitespace-nowrap shrink-0"
                            >
                              Open
                            </motion.button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="pt-4 border-t border-[#1C345E] space-y-2">
                      {deleteCitizenError && (
                        <div className="p-2.5 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]">
                          {deleteCitizenError}
                        </div>
                      )}
                      {!confirmDeleteCitizen ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setConfirmDeleteCitizen(true);
                            setDeleteCitizenError(null);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-red-300 hover:text-red-200 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete Citizen Profile (Admin)</span>
                        </motion.button>
                      ) : (
                        <div className="p-3 bg-red-950/50 border border-red-700/60 rounded-[2px] flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-red-200">
                            Remove {selectedCitizen.citizenCode}?
                          </span>
                          <div className="flex items-center gap-2">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={handleConfirmDeleteCitizen}
                              className="px-3 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-[2px]"
                            >
                              Confirm Delete
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => setConfirmDeleteCitizen(false)}
                              className="px-3 py-1 text-xs font-medium text-slate-200 bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px]"
                            >
                              Cancel
                            </motion.button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: OFFICIAL RELEASE LOGS */}
      {effectiveTab === 'releases' && (
        <div className="no-print space-y-5">
          <div className="bg-[#071326] border border-[#1C345E] rounded-[2px] p-3.5 sm:p-4">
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

          <section className="bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
            {filteredReleases.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-serif text-base font-semibold text-white">
                  No official release entries found.
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Approved requests marked as Released will appear in this permanent log.
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Release Cards (< md) */}
                <div className="md:hidden divide-y divide-[#1C345E]">
                  {filteredReleases.map((req) => {
                    const rel = req.releaseRecord!;
                    const citizen = getCitizen(req.citizenId);
                    return (
                      <div key={req.id} className="p-4 space-y-2.5 hover:bg-[#09172E] transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                              {rel.releaseNumber}
                            </p>
                            <p className="text-sm font-semibold text-white mt-0.5">
                              {req.serviceName}
                            </p>
                          </div>
                          <span className="font-mono text-[11px] text-slate-300 tabular-nums shrink-0 border border-[#1C345E] px-2 py-0.5 bg-[#050E1D] rounded-[2px]">
                            {rel.orNumber}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300 space-y-0.5">
                          <p>
                            Applicant:{' '}
                            <span className="text-white">
                              {citizen ? citizen.getFullName() : 'Unknown'}
                            </span>
                          </p>
                          <p>
                            Claimed by: <span className="text-white">{rel.claimedBy}</span>
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#1C345E]/60">
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {req.referenceNumber} · {formatShortDate(rel.releasedAt)}
                          </span>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setSlipRequest(req)}
                            className="px-3 py-1.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
                          >
                            View Slip
                          </motion.button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop / Tablet Ledger Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#1C345E] bg-[#050E1D]/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        <th className="py-3 px-4 whitespace-nowrap">Release No.</th>
                        <th className="py-3 px-4 whitespace-nowrap">Docket No.</th>
                        <th className="py-3 px-4">Document &amp; Applicant</th>
                        <th className="py-3 px-4">Claimed By</th>
                        <th className="py-3 px-4 whitespace-nowrap">OR No.</th>
                        <th className="py-3 px-4 whitespace-nowrap text-right">Released On</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Slip</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C345E] text-sm">
                      {filteredReleases.map((req) => {
                        const rel = req.releaseRecord!;
                        const citizen = getCitizen(req.citizenId);
                        return (
                          <tr key={req.id} className="hover:bg-[#09172E] transition-colors">
                            <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                              {rel.releaseNumber}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                              {req.referenceNumber}
                            </td>
                            <td className="py-3.5 px-4 min-w-[200px]">
                              <p className="font-semibold text-white text-[13px]">
                                {req.serviceName}
                              </p>
                              <p className="text-xs text-slate-300 mt-0.5">
                                {citizen ? citizen.getFullName() : 'Unknown'}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-200 whitespace-nowrap">
                              {rel.claimedBy}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                              {rel.orNumber}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-300 text-right tabular-nums whitespace-nowrap">
                              {formatShortDate(rel.releasedAt)}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => setSlipRequest(req)}
                                className="px-3 py-1 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
                              >
                                View Slip
                              </motion.button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: ADMIN CONTROL PANEL (Admin Only) */}
      {effectiveTab === 'admin' && isAdmin && (
        <div className="no-print space-y-5">
          <div className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
                  Authority Matrix
                </p>
                <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
                  Administrator Role &amp; Access Control
                </h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Active Admin:{' '}
                  <span className="font-mono text-white break-all">{activeStaff.email}</span>. Every new Google account enters as Pending Approval until assigned a role and activated.
                </p>
              </div>
            </div>
          </div>

          {/* Admin 4-Cell Architectural Metric Band */}
          <div className="bg-[#071326] border border-[#1C345E] rounded-[2px] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-[#1C345E]">
            <div className="p-4 sm:p-5 odd:border-r lg:border-r border-[#1C345E]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Total Google Accounts
              </p>
              <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                {adminStats.total}
              </p>
            </div>
            <div className="p-4 sm:p-5 lg:border-r border-[#1C345E]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Active Agency Staff
              </p>
              <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-emerald-300 tabular-nums">
                {adminStats.activeCount}
              </p>
            </div>
            <div className="p-4 sm:p-5 odd:border-r lg:border-r border-[#1C345E]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Pending Approval
              </p>
              <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#FACC15] tabular-nums">
                {adminStats.pendingCount}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Administrators
              </p>
              <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                {adminStats.adminsCount}
              </p>
            </div>
          </div>

          {/* Admin Search & Status Filter */}
          <div className="bg-[#071326] border border-[#1C345E] rounded-[2px] p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={adminQuery}
                onChange={(e) => setAdminQuery(e.target.value)}
                placeholder="Search staff by name, Google email, role, or unit..."
                aria-label="Search staff accounts"
                className={`${INPUT_CLASS} pl-9`}
              />
            </div>

            <div className="inline-flex items-center p-1 bg-[#050E1D] border border-[#1C345E] rounded-[2px] self-start sm:self-auto">
              {(['ALL', 'PENDING', 'ACTIVE'] as const).map((filterKey) => {
                const active = adminStatusFilter === filterKey;
                return (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => setAdminStatusFilter(filterKey)}
                    className={`relative px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                      active ? 'text-[#050E1D] font-semibold' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-filter-tab"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 bg-[#FACC15] rounded-[2px]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      {filterKey === 'ALL' ? 'All' : filterKey === 'PENDING' ? 'Pending' : 'Active'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {adminActionError && (
            <div
              role="alert"
              className="p-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]"
            >
              {adminActionError}
            </div>
          )}

          <section className="bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
            {filteredStaff.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-serif text-base font-semibold text-white">
                  No matching Google accounts found.
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Staff Cards (< md) */}
                <div className="md:hidden divide-y divide-[#1C345E]">
                  {filteredStaff.map((staff) => (
                    <div key={staff.uid} className="p-4 space-y-3 hover:bg-[#09172E] transition-colors">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {staff.photoURL ? (
                            <img
                              src={staff.photoURL}
                              alt={staff.displayName}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-[2px] object-cover border border-[#1C345E] shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-[2px] bg-[#050E1D] border border-[#1C345E] text-[#FACC15] flex items-center justify-center text-xs font-bold shrink-0">
                              {staff.displayName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {staff.displayName}
                              {staff.uid === activeStaff.uid && (
                                <span className="ml-1.5 text-[10px] font-mono text-[#FACC15]">
                                  (You)
                                </span>
                              )}
                            </p>
                            <p className="font-mono text-[11px] text-slate-300 truncate">
                              {staff.email}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border rounded-[2px] shrink-0 ${
                            staff.active
                              ? 'border-emerald-400/40 text-emerald-300 bg-emerald-950/30'
                              : 'border-[#FACC15]/40 text-[#FACC15] bg-[#FACC15]/10'
                          }`}
                        >
                          {staff.active ? 'Active' : 'Pending'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                        <div>
                          <span className="text-slate-400">Role:</span>{' '}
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
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          {staff.employeeCode || '—'}
                        </div>
                        <div className="col-span-2 truncate">
                          <span className="text-slate-400">Unit:</span> {staff.officeUnit}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {staff.role === StaffRole.Pending && (
                          <>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => handleQuickApprove(staff, StaffRole.Officer)}
                              className="flex-1 px-2.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-[2px] transition-colors whitespace-nowrap"
                            >
                              Approve Officer
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => handleQuickApprove(staff, StaffRole.Clerk)}
                              className="flex-1 px-2.5 py-2 text-xs font-semibold text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
                            >
                              Approve Clerk
                            </motion.button>
                          </>
                        )}
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => openRoleEditor(staff)}
                          className="w-full sm:w-auto px-3 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors whitespace-nowrap"
                        >
                          Manage Access
                        </motion.button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop / Tablet Roster Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#1C345E] bg-[#050E1D]/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        <th className="py-3 px-4">Google Account</th>
                        <th className="py-3 px-4 whitespace-nowrap">Employee Code</th>
                        <th className="py-3 px-4 whitespace-nowrap">Assigned Role</th>
                        <th className="py-3 px-4">Office Unit</th>
                        <th className="py-3 px-4 whitespace-nowrap">Status</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Control</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C345E] text-sm">
                      {filteredStaff.map((staff) => (
                        <tr key={staff.uid} className="hover:bg-[#09172E] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              {staff.photoURL ? (
                                <img
                                  src={staff.photoURL}
                                  alt={staff.displayName}
                                  referrerPolicy="no-referrer"
                                  className="w-7 h-7 rounded-[2px] object-cover border border-[#1C345E] shrink-0"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-[2px] bg-[#050E1D] border border-[#1C345E] text-[#FACC15] flex items-center justify-center text-xs font-bold shrink-0">
                                  {staff.displayName.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-white text-[13px]">
                                  {staff.displayName}
                                  {staff.uid === activeStaff.uid && (
                                    <span className="ml-2 text-[10px] font-mono text-[#FACC15]">
                                      (You)
                                    </span>
                                  )}
                                </p>
                                <p className="font-mono text-[11px] text-slate-300">{staff.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                            {staff.employeeCode || '—'}
                          </td>
                          <td className="py-3.5 px-4 text-xs whitespace-nowrap">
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
                          <td className="py-3.5 px-4 text-xs text-slate-300">
                            {staff.officeUnit}
                          </td>
                          <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                            <span
                              className={`font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 border rounded-[2px] ${
                                staff.active
                                  ? 'border-emerald-400/40 text-emerald-300 bg-emerald-950/30'
                                  : 'border-[#FACC15]/40 text-[#FACC15] bg-[#FACC15]/10'
                              }`}
                            >
                              {staff.active ? 'Active' : 'Pending'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {staff.role === StaffRole.Pending && (
                                <>
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => handleQuickApprove(staff, StaffRole.Officer)}
                                    className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-[2px] transition-colors"
                                  >
                                    Approve Officer
                                  </motion.button>
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => handleQuickApprove(staff, StaffRole.Clerk)}
                                    className="px-2.5 py-1 text-xs font-semibold text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors"
                                  >
                                    Approve Clerk
                                  </motion.button>
                                </>
                              )}
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => openRoleEditor(staff)}
                                className="px-3 py-1 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
                              >
                                Manage Access
                              </motion.button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* Modal: Register New Citizen */}
      <AnimatePresence>
        {showRegisterModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#02060D]/80 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#1C345E]">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
                    Civil Registry Intake
                  </p>
                  <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
                    Register Citizen Profile
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  aria-label="Close registration form"
                  className="p-1.5 border border-[#1C345E] text-slate-300 hover:border-[#FACC15] hover:text-white rounded-[2px]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {regError && (
                <div className="mt-4 p-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]">
                  {regError}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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

                <div className="sm:col-span-3 pt-3 border-t border-[#1C345E] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRegisterModal(false)}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px]"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    className="px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px]"
                  >
                    Save Citizen Record
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Edit Citizen Contact Details */}
      <AnimatePresence>
        {editingCitizen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#02060D]/80 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] w-full max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#1C345E]">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-white">
                    Edit Citizen Contact Info
                  </h2>
                  <p className="font-mono text-[11px] text-[#FACC15] mt-0.5">
                    {editingCitizen.citizenCode} · {editingCitizen.getFullName()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCitizen(null)}
                  aria-label="Close edit citizen modal"
                  className="p-1.5 border border-[#1C345E] text-slate-300 hover:border-[#FACC15] hover:text-white rounded-[2px]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {editCitizenError && (
                <div className="mt-4 p-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]">
                  {editCitizenError}
                </div>
              )}

              <form onSubmit={handleSaveCitizenEdit} className="mt-4 space-y-3.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                    Contact Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={editContact}
                    onChange={(e) => setEditContact(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editCitizenEmail}
                    onChange={(e) => setEditCitizenEmail(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                    Street / House Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                    District / Barangay
                  </label>
                  <select
                    value={editDistrict}
                    onChange={(e) => setEditDistrict(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="pt-3 border-t border-[#1C345E] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCitizen(null)}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px]"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    disabled={savingCitizen}
                    className="px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-[2px]"
                  >
                    {savingCitizen ? 'Saving...' : 'Save Changes'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Admin Role & Access Editor */}
      <AnimatePresence>
        {editingStaff && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#02060D]/80 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] w-full max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#1C345E]">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-white">
                    Manage Staff Access
                  </h2>
                  <p className="font-mono text-[11px] text-[#FACC15] mt-0.5 break-all">
                    {editingStaff.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  aria-label="Close access modal"
                  className="p-1.5 border border-[#1C345E] text-slate-300 hover:border-[#FACC15] hover:text-white rounded-[2px]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {adminError && (
                <div className="mt-4 p-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]">
                  {adminError}
                </div>
              )}

              <form onSubmit={handleRoleSave} className="mt-4 space-y-3.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
                    Assigned Role
                  </label>
                  <select
                    value={editRole}
                    disabled={editingStaff.uid === activeStaff.uid}
                    onChange={(e) => setEditRole(e.target.value as StaffRole)}
                    className={`${INPUT_CLASS} disabled:opacity-60`}
                  >
                    <option value={StaffRole.Admin}>Administrator (Full Control)</option>
                    <option value={StaffRole.Officer}>Processing Officer (Review, Approve, Release)</option>
                    <option value={StaffRole.Clerk}>Records Clerk (Intake &amp; Release)</option>
                    <option value={StaffRole.Pending}>Pending Approval (No Access)</option>
                  </select>
                  {editingStaff.uid === activeStaff.uid && (
                    <p className="text-[11px] text-slate-400 mt-1">
                      Current Administrator role cannot be downgraded while signed in.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1">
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
                      className="w-4 h-4 rounded-[2px] border-[#1C345E] bg-[#050E1D] accent-[#FACC15]"
                    />
                    <span>Account Active (permitted to access agency records)</span>
                  </label>
                )}

                <div className="pt-3 border-t border-[#1C345E] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingStaff(null)}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px]"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    disabled={savingRole}
                    className="px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-[2px]"
                  >
                    {savingRole ? 'Saving...' : 'Save Role & Access'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal / Printable Slip: Official Document Release Acknowledgement */}
      <AnimatePresence>
        {slipRequest && slipRequest.releaseRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#02060D]/80 backdrop-blur-[2px] print:static print:bg-white print:p-0"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              className="bg-white text-slate-900 border border-slate-300 border-t-4 border-t-[#050E1D] rounded-[2px] w-full max-w-lg max-h-[90dvh] overflow-y-auto p-5 sm:p-6 print:border-0 print:max-w-none print:max-h-none"
            >
              <div className="flex items-start justify-between pb-4 border-b border-slate-300">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                    OFFICE OF PUBLIC SERVICES &amp; CIVIL RECORDS
                  </p>
                  <h2 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                    Official Release Acknowledgement Slip
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSlipRequest(null)}
                  aria-label="Close release slip"
                  className="no-print p-1.5 text-slate-500 hover:bg-slate-100 rounded-[2px]"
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
                  <dt className="text-slate-500">Date &amp; Time Released</dt>
                  <dd className="font-mono text-slate-900 tabular-nums text-right">
                    {formatDateTime(slipRequest.releaseRecord.releasedAt)}
                  </dd>
                </div>
              </dl>

              <div className="no-print mt-6 pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSlipRequest(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-[2px]"
                >
                  Close
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px]"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print Slip</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
