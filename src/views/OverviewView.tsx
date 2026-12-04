import { motion } from 'motion/react';
import { ArrowRight, ClipboardList, FilePlus2, FolderArchive } from 'lucide-react';
import { AppView } from '../components/AppShell';
import { formatCurrency, formatShortDate } from '../components/Formatters';
import { StatusLabel } from '../components/StatusLabel';
import { Citizen } from '../models/Citizen';
import { ServiceRequest } from '../models/ServiceRequest';
import { AgencySummary, ServiceCategory } from '../models/types';

interface OverviewViewProps {
  summary: AgencySummary;
  recentRequests: ServiceRequest[];
  getCitizen: (id: string) => Citizen | undefined;
  onNavigate: (view: AppView) => void;
  onInspectRequest: (requestId: string) => void;
}

const CATEGORIES: ServiceCategory[] = [
  ServiceCategory.Certification,
  ServiceCategory.Clearance,
  ServiceCategory.Permit,
  ServiceCategory.OfficialRecord,
];

export function OverviewView({
  summary,
  recentRequests,
  getCitizen,
  onNavigate,
  onInspectRequest,
}: OverviewViewProps) {
  const activeQueue = recentRequests.filter((r) => r.isActive()).slice(0, 6);
  const reviewQueueCount = summary.pendingCount + summary.underReviewCount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Agency Operations Summary
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Daily overview of citizen service applications, ongoing reviews, and completed document releases.
          </p>
        </div>
        <div className="text-xs text-[#FACC15] font-mono tabular-nums whitespace-nowrap">
          {summary.registeredCitizens} Registered Citizens · {summary.totalRequests} Total Records
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <section
        aria-label="Key Service Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-[#112240] border border-[#233554] rounded-md divide-y sm:divide-y-0 sm:divide-x divide-[#233554]"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-300">Active Requests</p>
          <p className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
            {summary.activeRequests}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Currently in processing pipeline
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-300">Pending & Under Review</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#FACC15] tabular-nums">
            {reviewQueueCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
            {summary.pendingCount} Pending · {summary.underReviewCount} Under Review
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-300">Approved for Pickup</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-300 tabular-nums">
            {summary.approvedCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Signed and awaiting citizen claim
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-300">Completed Releases</p>
          <p className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
            {summary.releasedCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
            Fees collected: {formatCurrency(summary.totalCollectedFees)}
          </p>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Active Queue Table */}
        <section className="lg:col-span-2 bg-[#112240] border border-[#233554] rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-[#233554] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Active Processing Queue
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Applications awaiting review, approval, or citizen release
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('track-status')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#FACC15] hover:underline whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {activeQueue.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-white">
                All filed requests have been released.
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Create a new citizen service request to begin processing.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('new-request')}
                className="mt-4 px-4 py-2 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors"
              >
                Create Service Request
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#233554] bg-[#0A192F]/50 text-[12px] font-semibold text-slate-300">
                    <th className="py-2.5 px-4 whitespace-nowrap">Reference No.</th>
                    <th className="py-2.5 px-4">Applicant & Service</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                    <th className="py-2.5 px-4 whitespace-nowrap text-right">Updated</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#233554] text-sm">
                  {activeQueue.map((req) => {
                    const citizen = getCitizen(req.citizenId);
                    return (
                      <tr
                        key={req.id}
                        className="hover:bg-[#173054]/60 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                          {req.referenceNumber}
                        </td>
                        <td className="py-3 px-4 min-w-[200px]">
                          <p className="font-medium text-white text-[13px]">
                            {citizen ? citizen.getFullName() : 'Unknown Applicant'}
                          </p>
                          <p className="text-xs text-slate-300 mt-0.5">
                            {req.serviceName} · {req.category}
                          </p>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <StatusLabel status={req.status} compact />
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-300 text-right tabular-nums whitespace-nowrap">
                          {formatShortDate(req.updatedAt)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onInspectRequest(req.id)}
                            className="px-2.5 py-1 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded transition-colors"
                          >
                            Process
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

        {/* Right Column: Service Breakdown & Quick Actions */}
        <div className="space-y-6">
          <section className="bg-[#112240] border border-[#233554] rounded-md p-5">
            <h2 className="font-display text-base font-semibold text-white">
              Volume by Category
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Distribution across municipal service types
            </p>

            <div className="mt-4 space-y-3.5">
              {CATEGORIES.map((category) => {
                const count = summary.byCategory[category];
                const pct =
                  summary.totalRequests > 0
                    ? Math.round((count / summary.totalRequests) * 100)
                    : 0;
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-200">{category}</span>
                      <span className="font-mono text-[#FACC15] tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#0A192F] rounded-sm overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        style={{ width: `${pct}%`, transformOrigin: 'left' }}
                        className="h-full bg-[#FACC15]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-[#112240] border border-[#233554] rounded-md p-5">
            <h2 className="font-display text-base font-semibold text-white">
              Office Workflows
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Direct shortcuts for frontline staff
            </p>

            <div className="mt-4 divide-y divide-[#233554] border-t border-[#233554]">
              <button
                type="button"
                onClick={() => onNavigate('new-request')}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#173054]/60 px-2 transition-colors rounded"
              >
                <div className="flex items-center gap-2.5">
                  <FilePlus2 className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Encode New Application
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Log certification, clearance, or permit
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('track-status')}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#173054]/60 px-2 transition-colors rounded"
              >
                <div className="flex items-center gap-2.5">
                  <ClipboardList className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Update Case Status
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Review, approve, or release pending items
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('records')}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#173054]/60 px-2 transition-colors rounded"
              >
                <div className="flex items-center gap-2.5">
                  <FolderArchive className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Directory, Releases & Admin
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Verify citizen records, OR receipts, and roles
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
