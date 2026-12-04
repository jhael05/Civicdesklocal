import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, ClipboardList, Printer, Search, Trash2, X } from 'lucide-react';
import { formatCurrency, formatDateTime, formatShortDate } from '../components/Formatters';
import { StatusLabel } from '../components/StatusLabel';
import { AgencyStaff } from '../models/AgencyStaff';
import { Citizen } from '../models/Citizen';
import { ServiceRequest } from '../models/ServiceRequest';
import { RequestStatus, ServiceCategory } from '../models/types';

interface TrackStatusViewProps {
  requests: ServiceRequest[];
  selectedRequestId: string | null;
  onSelectRequest: (id: string) => void;
  getCitizen: (id: string) => Citizen | undefined;
  activeStaff: AgencyStaff;
  suggestedOrNumber: string;
  onUpdateStatus: (
    requestId: string,
    nextStatus: RequestStatus,
    remarks: string,
    claimDetails?: { claimedBy: string; orNumber: string }
  ) => Promise<void>;
  onUpdateNotes: (requestId: string, notes: string) => Promise<void>;
  onDeleteRequest: (requestId: string) => Promise<void>;
  onNavigateNewRequest: () => void;
}

const STATUS_FILTERS: (RequestStatus | 'ALL')[] = [
  'ALL',
  RequestStatus.Pending,
  RequestStatus.UnderReview,
  RequestStatus.Approved,
  RequestStatus.Released,
];

const WORKFLOW_STAGES: RequestStatus[] = [
  RequestStatus.Pending,
  RequestStatus.UnderReview,
  RequestStatus.Approved,
  RequestStatus.Released,
];

const INPUT_CLASS =
  'w-full px-3 py-2 text-xs sm:text-sm text-white bg-[#050E1D] border border-[#1C345E] rounded-[2px] placeholder:text-slate-400 focus:outline-none focus:border-[#FACC15] transition-colors';

export function TrackStatusView({
  requests,
  selectedRequestId,
  onSelectRequest,
  getCitizen,
  activeStaff,
  suggestedOrNumber,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteRequest,
  onNavigateNewRequest,
}: TrackStatusViewProps) {
  const detailPanelRef = useRef<HTMLElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | 'ALL'>('ALL');

  const [remarks, setRemarks] = useState('');
  const [claimedBy, setClaimedBy] = useState('');
  const [orNumber, setOrNumber] = useState('');
  const [editingNotes, setEditingNotes] = useState('');
  const [notesSavedBanner, setNotesSavedBanner] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showSlipModal, setShowSlipModal] = useState(false);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: requests.length,
      [RequestStatus.Pending]: 0,
      [RequestStatus.UnderReview]: 0,
      [RequestStatus.Approved]: 0,
      [RequestStatus.Released]: 0,
    };
    for (const r of requests) {
      counts[r.status] = (counts[r.status] || 0) + 1;
    }
    return counts;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== 'ALL' && req.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && req.category !== categoryFilter) return false;
      if (!q) return true;
      const citizen = getCitizen(req.citizenId);
      return (
        req.referenceNumber.toLowerCase().includes(q) ||
        req.serviceName.toLowerCase().includes(q) ||
        req.purpose.toLowerCase().includes(q) ||
        (citizen && citizen.getFullName().toLowerCase().includes(q)) ||
        (citizen && citizen.getNaturalName().toLowerCase().includes(q)) ||
        (citizen && citizen.citizenCode.toLowerCase().includes(q))
      );
    });
  }, [requests, statusFilter, categoryFilter, searchQuery, getCitizen]);

  const activeRequest = useMemo(() => {
    if (selectedRequestId) {
      const found =
        filteredRequests.find((r) => r.id === selectedRequestId) ||
        requests.find((r) => r.id === selectedRequestId);
      if (found) return found;
    }
    return filteredRequests[0] || null;
  }, [selectedRequestId, filteredRequests, requests]);

  const activeCitizen = activeRequest ? getCitizen(activeRequest.citizenId) : undefined;

  useEffect(() => {
    if (activeRequest) {
      setEditingNotes(activeRequest.notes);
      setRemarks('');
      setActionError(null);
      setNotesSavedBanner(false);
      setConfirmDelete(false);
      setShowSlipModal(false);
      const citizen = getCitizen(activeRequest.citizenId);
      setClaimedBy(citizen ? citizen.getNaturalName() : '');
      setOrNumber(activeRequest.feeAmount === 0 ? 'EXEMPT' : suggestedOrNumber);
    }
  }, [activeRequest?.id, activeRequest?.status, suggestedOrNumber]);

  const handleSelectCase = (id: string) => {
    onSelectRequest(id);
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleTransition = async (nextStatus: RequestStatus) => {
    if (!activeRequest) return;
    setActionError(null);
    setUpdating(true);
    try {
      await onUpdateStatus(
        activeRequest.id,
        nextStatus,
        remarks,
        nextStatus === RequestStatus.Released
          ? { claimedBy, orNumber }
          : undefined
      );
      setRemarks('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest) return;
    setActionError(null);
    try {
      await onUpdateNotes(activeRequest.id, editingNotes);
      setNotesSavedBanner(true);
      setTimeout(() => setNotesSavedBanner(false), 2000);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save notes.');
    }
  };

  const handleDeleteActiveRequest = async () => {
    if (!activeRequest) return;
    setActionError(null);
    setUpdating(true);
    try {
      await onDeleteRequest(activeRequest.id);
      setConfirmDelete(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete case.');
    } finally {
      setUpdating(false);
    }
  };

  const allowedNext = activeRequest ? activeRequest.getNextAllowedStatuses() : [];
  const currentStageIdx = activeRequest ? WORKFLOW_STAGES.indexOf(activeRequest.status) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Editorial Header */}
      <header className="no-print pb-4 border-b border-[#1C345E]">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FACC15]">
          <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Docket Control</span>
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white tracking-tight mt-1">
          Application &amp; Case Tracking
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Search applications by reference number or applicant name, inspect supporting documents, and update case status.
        </p>
      </header>

      {/* Filter & Docket Search Toolbar */}
      <section className="no-print bg-[#071326] border border-[#1C345E] rounded-[2px] p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference no. (e.g. REQ-2026-0104), citizen name, or service..."
              aria-label="Search applications"
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ServiceCategory | 'ALL')}
            aria-label="Filter by service category"
            className="px-3 py-2 text-xs sm:text-sm text-white bg-[#050E1D] border border-[#1C345E] rounded-[2px] focus:outline-none focus:border-[#FACC15] md:w-56"
          >
            <option value="ALL">All Categories</option>
            {Object.values(ServiceCategory).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#050E1D] border border-[#1C345E] rounded-[2px]">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`relative px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                  active ? 'text-[#050E1D] font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="track-status-tab"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 bg-[#FACC15] rounded-[2px]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  {status === 'ALL' ? 'All' : status}{' '}
                  <span
                    className={`font-mono ml-1 tabular-nums ${
                      active ? 'text-[#050E1D]/80' : 'text-slate-400'
                    }`}
                  >
                    {statusCounts[status] ?? 0}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Workspace: Docket Index List + Formal Case Folio */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Docket Index */}
        <section className="lg:col-span-6 bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-serif text-base font-semibold text-white">
                No matching applications found.
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Try clearing your search filters or log a new service request.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                    setCategoryFilter('ALL');
                  }}
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px]"
                >
                  Clear Filters
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={onNavigateNewRequest}
                  className="px-3.5 py-1.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px]"
                >
                  New Request
                </motion.button>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile Cards (< md) */}
              <div className="md:hidden divide-y divide-[#1C345E]">
                {filteredRequests.map((req) => {
                  const citizen = getCitizen(req.citizenId);
                  const isSelected = activeRequest?.id === req.id;
                  return (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => handleSelectCase(req.id)}
                      className={`w-full text-left p-4 space-y-1.5 transition-colors border-l-2 ${
                        isSelected
                          ? 'bg-[#0F2242] border-l-[#FACC15]'
                          : 'border-l-transparent hover:bg-[#09172E]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                          {req.referenceNumber}
                        </span>
                        <StatusLabel status={req.status} compact />
                      </div>
                      <p className="text-sm font-semibold text-white">
                        {citizen ? citizen.getFullName() : 'Unknown Applicant'}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                        <span className="truncate">{req.serviceName}</span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                          {formatShortDate(req.updatedAt)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Tablet / Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1C345E] bg-[#050E1D]/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-4 whitespace-nowrap">Docket No.</th>
                      <th className="py-3 px-4">Applicant &amp; Service</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C345E] text-sm">
                    {filteredRequests.map((req) => {
                      const citizen = getCitizen(req.citizenId);
                      const isSelected = activeRequest?.id === req.id;
                      return (
                        <tr
                          key={req.id}
                          onClick={() => handleSelectCase(req.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#0F2242] shadow-[inset_3px_0_0_#FACC15]'
                              : 'hover:bg-[#09172E]'
                          }`}
                        >
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                            {req.referenceNumber}
                          </td>
                          <td className="py-3.5 px-4 min-w-[170px]">
                            <p className="font-semibold text-white text-[13px]">
                              {citizen ? citizen.getFullName() : 'Unknown Applicant'}
                            </p>
                            <p className="text-xs text-slate-300 mt-0.5">
                              {req.serviceName}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <StatusLabel status={req.status} compact />
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-300 text-right tabular-nums whitespace-nowrap">
                            {formatShortDate(req.updatedAt)}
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

        {/* Formal Case Folio Panel */}
        <aside
          ref={detailPanelRef}
          className="lg:col-span-6 bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] p-4 sm:p-6 space-y-5 scroll-mt-20 lg:sticky lg:top-24"
        >
          {!activeRequest ? (
            <p className="text-sm text-slate-300 py-8 text-center">
              Select an application record from the docket list to view details and update status.
            </p>
          ) : (
            <>
              {/* Folio Header */}
              <div className="pb-4 border-b border-[#1C345E] flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                    FOLIO // {activeRequest.referenceNumber}
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-white mt-1">
                    {activeRequest.serviceName}
                  </h2>
                  <p className="font-mono text-[11px] text-slate-300 mt-1">
                    {activeRequest.category} · Filed {formatShortDate(activeRequest.submittedAt)} ·{' '}
                    <span className="text-white font-semibold tabular-nums">
                      {formatCurrency(activeRequest.feeAmount)}
                    </span>
                  </p>
                </div>
                <StatusLabel status={activeRequest.status} />
              </div>

              {/* 4-Stage Architectural Milestone Bar */}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-2">
                  Processing Milestone
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {WORKFLOW_STAGES.map((stage, idx) => {
                    const reached = idx <= currentStageIdx;
                    return (
                      <div key={stage} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-[2px] transition-colors duration-200 ${
                            reached ? 'bg-[#FACC15]' : 'bg-[#050E1D] border border-[#1C345E]'
                          }`}
                        />
                        <p
                          className={`font-mono text-[10px] truncate ${
                            reached ? 'font-semibold text-white' : 'text-slate-500'
                          }`}
                        >
                          0{idx + 1} {stage}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Applicant & Request Brief */}
              <div className="pt-4 border-t border-[#1C345E] space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                    Applicant
                  </span>
                  <span className="font-semibold text-white text-right">
                    {activeCitizen ? activeCitizen.getFullName() : 'Unknown'}{' '}
                    {activeCitizen && (
                      <span className="font-mono text-[#FACC15] font-normal">
                        ({activeCitizen.citizenCode})
                      </span>
                    )}
                  </span>
                </div>
                {activeCitizen && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                        Contact
                      </span>
                      <span className="font-mono text-slate-200 tabular-nums text-right">
                        {activeCitizen.contactNumber}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                        Address
                      </span>
                      <span className="text-slate-200 text-right">
                        {activeCitizen.getFormattedAddress()}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase text-slate-400 shrink-0">
                    Purpose
                  </span>
                  <span className="text-white text-right">{activeRequest.purpose}</span>
                </div>
                <div className="pt-2">
                  <span className="font-mono text-[11px] uppercase text-slate-400 block mb-1.5">
                    Verified Requirements
                  </span>
                  {activeRequest.submittedRequirements.length === 0 ? (
                    <span className="text-slate-400">None checked</span>
                  ) : (
                    <ul className="space-y-1 text-slate-200 bg-[#050E1D] border border-[#1C345E] rounded-[2px] p-3">
                      {activeRequest.submittedRequirements.map((req) => (
                        <li key={req} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Status Action Controls */}
              {allowedNext.length > 0 ? (
                <div className="pt-4 border-t border-[#1C345E] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider font-semibold text-white">
                      Stage Transition Control
                    </h3>
                    <span className="font-mono text-[11px] text-[#FACC15] truncate">
                      {activeStaff.displayName} [{activeStaff.getRoleLabel()}]
                    </span>
                  </div>

                  {actionError && (
                    <div
                      role="alert"
                      className="p-2.5 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]"
                    >
                      {actionError}
                    </div>
                  )}

                  {allowedNext.includes(RequestStatus.Released) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 bg-[#050E1D] border border-[#1C345E] rounded-[2px]">
                      <div>
                        <label
                          htmlFor="release-claimed-by"
                          className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1"
                        >
                          Claimed By (Full Name) *
                        </label>
                        <input
                          id="release-claimed-by"
                          type="text"
                          value={claimedBy}
                          onChange={(e) => setClaimedBy(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs text-white bg-[#071326] border border-[#1C345E] rounded-[2px] focus:outline-none focus:border-[#FACC15]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="release-or-num"
                          className="block font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1"
                        >
                          Official Receipt (OR) No.
                        </label>
                        <input
                          id="release-or-num"
                          type="text"
                          value={orNumber}
                          onChange={(e) => setOrNumber(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs font-mono text-white bg-[#071326] border border-[#1C345E] rounded-[2px] focus:outline-none focus:border-[#FACC15]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="status-remarks"
                      className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1"
                    >
                      Action Remarks (recorded in audit trail)
                    </label>
                    <input
                      id="status-remarks"
                      type="text"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Enter evaluation note or verification remark..."
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {allowedNext.map((nextStatus) => {
                      const isForward =
                        WORKFLOW_STAGES.indexOf(nextStatus) > currentStageIdx;
                      const requiresOfficerOrAdmin =
                        nextStatus === RequestStatus.Approved && !activeStaff.canApprove();
                      return (
                        <motion.button
                          key={nextStatus}
                          type="button"
                          whileHover={requiresOfficerOrAdmin ? undefined : { y: -1 }}
                          whileTap={requiresOfficerOrAdmin ? undefined : { scale: 0.97 }}
                          disabled={updating || requiresOfficerOrAdmin}
                          title={
                            requiresOfficerOrAdmin
                              ? 'Approval requires Processing Officer or Administrator role'
                              : undefined
                          }
                          onClick={() => handleTransition(nextStatus)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-[2px] transition-colors whitespace-nowrap disabled:opacity-50 ${
                            isForward
                              ? 'bg-[#FACC15] text-[#050E1D] hover:bg-[#EAB308]'
                              : 'bg-[#09172E] text-white border border-[#1C345E] hover:border-[#FACC15]'
                          }`}
                        >
                          <span>
                            {isForward ? `Mark as ${nextStatus}` : `Return to ${nextStatus}`}
                          </span>
                          {isForward && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
                        </motion.button>
                      );
                    })}
                  </div>
                  {allowedNext.includes(RequestStatus.Approved) && !activeStaff.canApprove() && (
                    <p className="text-[11px] text-amber-300">
                      Note: Only a Processing Officer or Administrator can approve applications.
                    </p>
                  )}
                </div>
              ) : (
                activeRequest.releaseRecord && (
                  <div className="p-3.5 bg-[#050E1D] border border-[#FACC15]/40 rounded-[2px] space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#FACC15]">
                        Official Release Recorded
                      </p>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setShowSlipModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
                      >
                        <Printer className="w-3 h-3" aria-hidden="true" />
                        <span>View / Print Slip</span>
                      </motion.button>
                    </div>
                    <p className="text-slate-300">
                      Release No.:{' '}
                      <span className="font-mono font-medium text-white tabular-nums">
                        {activeRequest.releaseRecord.releaseNumber}
                      </span>{' '}
                      · OR:{' '}
                      <span className="font-mono font-medium text-white tabular-nums">
                        {activeRequest.releaseRecord.orNumber}
                      </span>
                    </p>
                    <p className="text-slate-300">
                      Claimed by{' '}
                      <span className="font-medium text-white">
                        {activeRequest.releaseRecord.claimedBy}
                      </span>{' '}
                      on {formatDateTime(activeRequest.releaseRecord.releasedAt)}
                    </p>
                  </div>
                )
              )}

              {/* Desk Notes */}
              <form onSubmit={handleSaveNotes} className="pt-4 border-t border-[#1C345E] space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="case-notes" className="font-mono text-[11px] uppercase tracking-wider font-semibold text-white">
                    Case Notes
                  </label>
                  {notesSavedBanner && (
                    <span className="font-mono text-[11px] font-medium text-[#FACC15]">SAVED</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    id="case-notes"
                    type="text"
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                    placeholder="Internal handling notes..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs text-white bg-[#050E1D] border border-[#1C345E] rounded-[2px] placeholder:text-slate-400 focus:outline-none focus:border-[#FACC15]"
                  />
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.96 }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] whitespace-nowrap shrink-0"
                  >
                    Save Note
                  </motion.button>
                </div>
              </form>

              {/* Chronological Audit Ledger */}
              <div className="pt-4 border-t border-[#1C345E]">
                <h3 className="font-mono text-[11px] uppercase tracking-wider font-semibold text-white mb-3">
                  Status Audit Ledger
                </h3>
                <ol className="space-y-3">
                  {[...activeRequest.statusHistory].reverse().map((entry, idx) => (
                    <li
                      key={`${entry.timestamp}-${idx}`}
                      className="text-xs pb-3 border-b border-[#1C345E]/70 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusLabel status={entry.status} compact />
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {formatDateTime(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-slate-200 mt-1.5">{entry.remarks}</p>
                      <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                        Officer: {entry.officerName}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Admin-Only Case Removal */}
              {activeStaff.isAdmin() && (
                <div className="pt-4 border-t border-[#1C345E]">
                  {!confirmDelete ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-300 hover:text-red-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete Case Record (Admin)</span>
                    </motion.button>
                  ) : (
                    <div className="p-3 bg-red-950/50 border border-red-700/60 rounded-[2px] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-red-200">
                        Permanently remove {activeRequest.referenceNumber}?
                      </span>
                      <div className="flex items-center gap-2">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={updating}
                          onClick={handleDeleteActiveRequest}
                          className="px-3 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-[2px]"
                        >
                          Confirm Delete
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => setConfirmDelete(false)}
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

      {/* Animated Printable Release Slip Modal */}
      <AnimatePresence>
        {showSlipModal && activeRequest && activeRequest.releaseRecord && (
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
                  onClick={() => setShowSlipModal(false)}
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
                    {activeRequest.releaseRecord.releaseNumber}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Application Reference</dt>
                  <dd className="font-mono text-slate-900 tabular-nums">
                    {activeRequest.referenceNumber}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Document / Service</dt>
                  <dd className="font-medium text-slate-900 text-right">
                    {activeRequest.serviceName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Applicant</dt>
                  <dd className="text-slate-900 text-right">
                    {activeCitizen ? activeCitizen.getFullName() : 'Registered Applicant'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Official Receipt (OR) No.</dt>
                  <dd className="font-mono text-slate-900 tabular-nums">
                    {activeRequest.releaseRecord.orNumber}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Fee Assessed</dt>
                  <dd className="font-mono text-slate-900 tabular-nums">
                    {formatCurrency(activeRequest.feeAmount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-slate-200">
                  <dt className="text-slate-500">Claimed By</dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {activeRequest.releaseRecord.claimedBy}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Releasing Officer</dt>
                  <dd className="text-slate-900 text-right">
                    {activeRequest.releaseRecord.releasedByName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Date &amp; Time Released</dt>
                  <dd className="font-mono text-slate-900 tabular-nums text-right">
                    {formatDateTime(activeRequest.releaseRecord.releasedAt)}
                  </dd>
                </div>
              </dl>

              <div className="no-print mt-6 pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSlipModal(false)}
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
