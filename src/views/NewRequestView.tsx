import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CheckCircle2, FilePlus2, Search, UserPlus } from 'lucide-react';
import { formatCurrency } from '../components/Formatters';
import { Citizen } from '../models/Citizen';
import { ServiceRequest } from '../models/ServiceRequest';
import { SERVICE_CATALOG } from '../models/types';

interface NewRequestViewProps {
  citizens: Citizen[];
  initialServiceCode?: string;
  onCreateCitizen: (input: {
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
  onSubmitRequest: (input: {
    citizenId: string;
    serviceCode: string;
    purpose: string;
    notes: string;
    submittedRequirements: string[];
  }) => Promise<ServiceRequest>;
  onTrackCreated: (requestId: string) => void;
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
  'w-full px-3 py-2 text-sm text-white bg-[#050E1D] border border-[#1C345E] rounded-[2px] placeholder:text-slate-400 focus:outline-none focus:border-[#FACC15] transition-colors';

export function NewRequestView({
  citizens,
  initialServiceCode,
  onCreateCitizen,
  onSubmitRequest,
  onTrackCreated,
}: NewRequestViewProps) {
  const [applicantMode, setApplicantMode] = useState<'existing' | 'new'>('existing');
  const [citizenSearch, setCitizenSearch] = useState('');
  const [selectedCitizenId, setSelectedCitizenId] = useState(citizens[0]?.id || '');

  // Inline new citizen form state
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

  // Service request details
  const initialSvc =
    SERVICE_CATALOG.find((s) => s.code === initialServiceCode) || SERVICE_CATALOG[0];
  const [serviceCode, setServiceCode] = useState(initialSvc.code);
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [checkedReqs, setCheckedReqs] = useState<string[]>(initialSvc.requirements);

  useEffect(() => {
    if (!initialServiceCode) return;
    const svc = SERVICE_CATALOG.find((s) => s.code === initialServiceCode);
    if (svc) {
      setServiceCode(svc.code);
      setCheckedReqs([...svc.requirements]);
      setSubmittedRequest(null);
    }
  }, [initialServiceCode]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<ServiceRequest | null>(null);

  const selectedService = useMemo(
    () => SERVICE_CATALOG.find((s) => s.code === serviceCode) || SERVICE_CATALOG[0],
    [serviceCode]
  );

  const filteredCitizens = useMemo(() => {
    const q = citizenSearch.trim().toLowerCase();
    if (!q) return citizens;
    return citizens.filter((c) => c.matchesQuery(q));
  }, [citizens, citizenSearch]);

  const activeCitizenId = useMemo(() => {
    if (selectedCitizenId && filteredCitizens.some((c) => c.id === selectedCitizenId)) {
      return selectedCitizenId;
    }
    return filteredCitizens[0]?.id || '';
  }, [selectedCitizenId, filteredCitizens]);

  const selectedCitizen = useMemo(
    () => citizens.find((c) => c.id === activeCitizenId),
    [citizens, activeCitizenId]
  );

  const handleServiceChange = (code: string) => {
    setServiceCode(code);
    const svc = SERVICE_CATALOG.find((s) => s.code === code);
    setCheckedReqs(svc ? [...svc.requirements] : []);
  };

  const toggleRequirement = (req: string) => {
    setCheckedReqs((prev) =>
      prev.includes(req) ? prev.filter((item) => item !== req) : [...prev, req]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      let targetCitizenId = activeCitizenId;

      if (applicantMode === 'new') {
        if (!firstName.trim() || !lastName.trim() || !contactNumber.trim() || !address.trim() || !idNumber.trim()) {
          setErrorMsg('Please complete all required citizen profile fields (Name, Contact, Address, and ID Number).');
          setSubmitting(false);
          return;
        }
        const created = await onCreateCitizen({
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
        targetCitizenId = created.id;
        setSelectedCitizenId(created.id);
      }

      if (!targetCitizenId) {
        setErrorMsg('Please select or register an applicant.');
        setSubmitting(false);
        return;
      }

      if (!purpose.trim()) {
        setErrorMsg('Please state the purpose of this service request.');
        setSubmitting(false);
        return;
      }

      const createdReq = await onSubmitRequest({
        citizenId: targetCitizenId,
        serviceCode,
        purpose,
        notes,
        submittedRequirements: checkedReqs,
      });

      setSubmittedRequest(createdReq);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmittedRequest(null);
    setPurpose('');
    setNotes('');
    setErrorMsg(null);
    setFirstName('');
    setMiddleName('');
    setLastName('');
    setContactNumber('');
    setEmail('');
    setAddress('');
    setIdNumber('');
    setApplicantMode('existing');
  };

  if (submittedRequest) {
    const citizen = citizens.find((c) => c.id === submittedRequest.citizenId);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="max-w-2xl mx-auto bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] p-5 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#FACC15] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
              Docket Confirmation
            </p>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-white mt-0.5">
              Service Request Logged
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              The application has been recorded in Firestore and placed in the pending review queue.
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-b border-[#1C345E] py-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Reference Number
            </p>
            <p className="font-mono font-semibold text-[#FACC15] mt-1 tabular-nums">
              {submittedRequest.referenceNumber}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Applicant
            </p>
            <p className="font-medium text-white mt-1">
              {citizen ? citizen.getFullName() : 'Registered Applicant'}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Service Requested
            </p>
            <p className="font-medium text-white mt-1">
              {submittedRequest.serviceName}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Assessed Fee
            </p>
            <p className="font-mono font-medium text-white mt-1 tabular-nums">
              {formatCurrency(submittedRequest.feeAmount)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onTrackCreated(submittedRequest.id)}
            className="px-5 py-2.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors whitespace-nowrap"
          >
            Open in Case Tracker
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleResetForm}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
          >
            File Another Request
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Editorial Header */}
      <header className="pb-4 border-b border-[#1C345E]">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FACC15]">
          <FilePlus2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Application Intake</span>
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white tracking-tight mt-1">
          New Citizen Service Request
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Select an existing applicant or register a new citizen profile, then specify the requested document or permit.
        </p>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-3 text-xs sm:text-sm text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Two-Section Filing Dossier */}
        <div className="lg:col-span-8 bg-[#071326] border border-[#1C345E] rounded-[2px] divide-y divide-[#1C345E]">
          {/* SECTION I — APPLICANT PROFILE */}
          <section className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1C345E]">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
                  Section I — Applicant Profile
                </p>
                <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
                  Registered Citizen Linkage
                </h2>
              </div>

              <div className="inline-flex items-center p-1 bg-[#050E1D] border border-[#1C345E] rounded-[2px] self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setApplicantMode('existing')}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                    applicantMode === 'existing'
                      ? 'text-[#050E1D] font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {applicantMode === 'existing' && (
                    <motion.span
                      layoutId="applicant-mode-tab"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-[#FACC15] rounded-[2px]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">Existing Citizen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApplicantMode('new')}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                    applicantMode === 'new'
                      ? 'text-[#050E1D] font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {applicantMode === 'new' && (
                    <motion.span
                      layoutId="applicant-mode-tab"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-[#FACC15] rounded-[2px]"
                      aria-hidden="true"
                    />
                  )}
                  <UserPlus className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                  <span className="relative z-10">Register New</span>
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {applicantMode === 'existing' ? (
                <motion.div
                  key="existing"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-4 space-y-4"
                >
                  <div>
                    <label htmlFor="citizen-search" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5">
                      Search Citizen Directory
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        id="citizen-search"
                        type="text"
                        value={citizenSearch}
                        onChange={(e) => setCitizenSearch(e.target.value)}
                        placeholder="Filter by name, citizen ID (e.g. CIT-2026-0041), or district..."
                        className={`${INPUT_CLASS} pl-9`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="citizen-select" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5">
                      Select Applicant
                    </label>
                    <select
                      id="citizen-select"
                      value={activeCitizenId}
                      onChange={(e) => setSelectedCitizenId(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {filteredCitizens.length === 0 ? (
                        <option value="">No matching citizen found</option>
                      ) : (
                        filteredCitizens.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.citizenCode} — {c.getFullName()} ({c.district})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {selectedCitizen && (
                    <div className="p-3.5 bg-[#050E1D] border border-[#1C345E] rounded-[2px] grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs text-slate-300">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-slate-400 block">Address</span>
                        <span className="text-white font-medium">
                          {selectedCitizen.getFormattedAddress()}
                        </span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-slate-400 block">Contact</span>
                        <span className="font-mono text-white font-medium tabular-nums">
                          {selectedCitizen.contactNumber}
                        </span>
                      </div>
                      <div className="sm:col-span-2 pt-2 border-t border-[#1C345E]">
                        <span className="font-mono text-[10px] uppercase text-slate-400">Presented ID: </span>
                        <span className="text-white font-medium">
                          {selectedCitizen.idType}{' '}
                          <span className="font-mono text-[#FACC15]">({selectedCitizen.idNumber})</span>
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="new"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4"
                >
                  <div>
                    <label htmlFor="new-fname" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      First Name *
                    </label>
                    <input
                      id="new-fname"
                      type="text"
                      required={applicantMode === 'new'}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-mname" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      Middle Name
                    </label>
                    <input
                      id="new-mname"
                      type="text"
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-lname" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      Last Name *
                    </label>
                    <input
                      id="new-lname"
                      type="text"
                      required={applicantMode === 'new'}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="new-bdate" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      Birth Date
                    </label>
                    <input
                      id="new-bdate"
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-contact" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      Contact Number *
                    </label>
                    <input
                      id="new-contact"
                      type="text"
                      required={applicantMode === 'new'}
                      placeholder="09XX-XXX-XXXX"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-email" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      Email Address
                    </label>
                    <input
                      id="new-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="new-address" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      Street / House Address *
                    </label>
                    <input
                      id="new-address"
                      type="text"
                      required={applicantMode === 'new'}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-district" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      District / Barangay
                    </label>
                    <select
                      id="new-district"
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
                    <label htmlFor="new-idtype" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      Valid ID Type
                    </label>
                    <select
                      id="new-idtype"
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
                    <label htmlFor="new-idnum" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1">
                      ID Reference Number *
                    </label>
                    <input
                      id="new-idnum"
                      type="text"
                      required={applicantMode === 'new'}
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* SECTION II — SERVICE SPECIFICATION & REQUIREMENTS */}
          <section className="p-4 sm:p-6 space-y-4">
            <div className="pb-4 border-b border-[#1C345E]">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
                Section II — Service Specification
              </p>
              <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
                Document Type &amp; Documentary Checklist
              </h2>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-2.5">
                Select Document / Service Type *
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SERVICE_CATALOG.map((item) => {
                  const isSelected = serviceCode === item.code;
                  return (
                    <motion.button
                      key={item.code}
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleServiceChange(item.code)}
                      className={`text-left p-3.5 border rounded-[2px] transition-colors flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'bg-[#0F2242] border-[#FACC15]'
                          : 'bg-[#050E1D] border-[#1C345E] hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#FACC15]">
                            {item.code} · {item.category}
                          </p>
                          <p className="text-xs sm:text-sm font-semibold text-white mt-0.5 leading-snug">
                            {item.name}
                          </p>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-[2px] border flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-[#FACC15] border-[#FACC15] text-[#050E1D]'
                              : 'border-[#1C345E]'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" aria-hidden="true" />}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono pt-1.5 border-t border-[#1C345E]/70">
                        <span className="text-slate-400">
                          {item.processingDays} {item.processingDays === 1 ? 'day' : 'days'}
                        </span>
                        <span className="text-white font-semibold tabular-nums">
                          {formatCurrency(item.fee)}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="request-purpose" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5">
                Stated Purpose *
              </label>
              <input
                id="request-purpose"
                type="text"
                required
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., Local employment requirement, business renewal, scholarship filing"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-2">
                Submitted Supporting Requirements
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedService.requirements.map((req) => {
                  const checked = checkedReqs.includes(req);
                  return (
                    <label
                      key={req}
                      className={`flex items-center gap-2.5 text-xs sm:text-sm px-3 py-2 border rounded-[2px] cursor-pointer select-none transition-colors ${
                        checked
                          ? 'bg-[#09172E] border-[#FACC15]/50 text-white'
                          : 'bg-[#050E1D] border-[#1C345E] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRequirement(req)}
                        className="w-4 h-4 rounded-[2px] border-[#1C345E] bg-[#050E1D] accent-[#FACC15]"
                      />
                      <span>{req}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="request-notes" className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5">
                Receiving Desk Remarks (Optional)
              </label>
              <textarea
                id="request-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add verification notes or special instructions..."
                className={INPUT_CLASS}
              />
            </div>
          </section>
        </div>

        {/* Right: Official Treasury Fee Assessment Slip */}
        <aside className="lg:col-span-4 bg-[#071326] border border-[#FACC15]/45 border-t-2 border-t-[#FACC15] rounded-[2px] overflow-hidden lg:sticky lg:top-24">
          <div className="px-5 py-4 border-b border-[#1C345E] bg-[#050E1D]/70">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
              Treasury Assessment Slip
            </p>
            <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
              Filing &amp; Fee Summary
            </h2>
          </div>

          <div className="p-5 space-y-5">
            <dl className="space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-[11px] uppercase text-slate-400">Applicant</dt>
                <dd className="font-medium text-white text-right">
                  {applicantMode === 'new'
                    ? firstName || lastName
                      ? `${firstName} ${lastName}`.trim()
                      : 'New Citizen Profile'
                    : selectedCitizen?.getFullName() || 'Not selected'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-[11px] uppercase text-slate-400">Service</dt>
                <dd className="font-medium text-white text-right">
                  {selectedService.name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-[11px] uppercase text-slate-400">Category</dt>
                <dd className="text-slate-200 text-right">{selectedService.category}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-[11px] uppercase text-slate-400">Turnaround</dt>
                <dd className="font-mono text-white text-right tabular-nums">
                  {selectedService.processingDays}{' '}
                  {selectedService.processingDays === 1 ? 'working day' : 'working days'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-[11px] uppercase text-slate-400">Requirements</dt>
                <dd className="font-mono text-white text-right tabular-nums">
                  {checkedReqs.length} / {selectedService.requirements.length} verified
                </dd>
              </div>
              <div className="pt-3 border-t border-dashed border-[#1C345E] flex justify-between items-baseline gap-2">
                <dt className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
                  Assessed Fee
                </dt>
                <dd className="font-mono text-xl font-bold text-[#FACC15] tabular-nums">
                  {formatCurrency(selectedService.fee)}
                </dd>
              </div>
            </dl>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              className="w-full px-4 py-3 text-xs sm:text-sm font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-[2px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
            >
              {submitting ? 'Submitting Request...' : 'Submit Official Application'}
            </motion.button>
          </div>
        </aside>
      </form>
    </motion.div>
  );
}
