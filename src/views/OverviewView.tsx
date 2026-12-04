import { motion } from 'motion/react';
import { ArrowRight, ClipboardList, FilePlus2, FolderArchive, LayoutDashboard } from 'lucide-react';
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

  const kpis = [
    {
      index: '01',
      label: 'Active Requests',
      value: summary.activeRequests,
      valueClass: 'text-white',
      sub: 'Currently in pipeline',
    },
    {
      index: '02',
      label: 'Pending & Review',
      value: reviewQueueCount,
      valueClass: 'text-[#FACC15]',
      sub: `${summary.pendingCount} Pending · ${summary.underReviewCount} Review`,
    },
    {
      index: '03',
      label: 'Approved for Pickup',
      value: summary.approvedCount,
      valueClass: 'text-emerald-300',
      sub: 'Awaiting citizen claim',
    },
    {
      index: '04',
      label: 'Completed Releases',
      value: summary.releasedCount,
      valueClass: 'text-white',
      sub: `Fees: ${formatCurrency(summary.totalCollectedFees)}`,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 sm:space-y-7"
    >
      {/* Editorial Bureau Header */}
      <header className="pb-4 border-b border-[#1C345E] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FACC15]">
            <LayoutDashboard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Operations Ledger</span>
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white tracking-tight mt-1">
            Agency Operations Summary
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Daily overview of citizen service applications, ongoing reviews, and completed document releases.
          </p>
        </div>
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#FACC15] bg-[#071326] border border-[#1C345E] px-3 py-1.5 rounded-[2px] tabular-nums whitespace-nowrap self-start sm:self-auto">
          {summary.registeredCitizens} Citizens · {summary.totalRequests} Dockets
        </div>
      </header>

      {/* Architectural 4-Column Metric Band */}
      <section
        aria-label="Key Service Metrics"
        className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] grid grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 divide-[#1C345E]"
      >
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: idx * 0.04 }}
            className="p-4 sm:p-6 odd:border-r xl:border-r xl:last:border-r-0 [&:nth-child(-n+2)]:border-b xl:[&:nth-child(-n+2)]:border-b-0 border-[#1C345E] hover:bg-[#09172E] transition-colors flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-slate-300 truncate">
                {kpi.label}
              </p>
              <span className="font-mono text-[10px] text-slate-500 tabular-nums shrink-0">
                {kpi.index}
              </span>
            </div>
            <p className={`font-serif text-3xl sm:text-4xl font-semibold tabular-nums leading-none mt-1 ${kpi.valueClass}`}>
              {kpi.value}
            </p>
            <p className="font-mono text-[11px] text-slate-400 tabular-nums truncate pt-1 border-t border-[#1C345E]/70">
              {kpi.sub}
            </p>
          </motion.div>
        ))}
      </section>

      {/* Main Content Split (7 / 5 Architectural Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Docket Queue */}
        <section className="lg:col-span-7 bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-[#1C345E] bg-[#050E1D]/60 flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
                Frontline Queue
              </p>
              <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
                Active Processing Docket
              </h2>
            </div>
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('track-status')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-[#FACC15] border border-[#1C345E] bg-[#09172E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
          </div>

          {activeQueue.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-serif text-base font-semibold text-white">
                All filed requests have been released.
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Create a new citizen service request to begin processing.
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('new-request')}
                className="mt-4 px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
              >
                Encode Service Request
              </motion.button>
            </div>
          ) : (
            <>
              {/* Mobile Docket Rows (< md) */}
              <div className="md:hidden divide-y divide-[#1C345E]">
                {activeQueue.map((req) => {
                  const citizen = getCitizen(req.citizenId);
                  return (
                    <div key={req.id} className="p-4 space-y-2.5 hover:bg-[#09172E] transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                            {req.referenceNumber}
                          </p>
                          <p className="text-sm font-semibold text-white mt-0.5">
                            {citizen ? citizen.getFullName() : 'Unknown Applicant'}
                          </p>
                        </div>
                        <StatusLabel status={req.status} compact />
                      </div>
                      <p className="text-xs text-slate-300">
                        {req.serviceName} ·{' '}
                        <span className="font-mono text-[11px] text-slate-400">{req.category}</span>
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-[#1C345E]/60">
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          Updated {formatShortDate(req.updatedAt)}
                        </span>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onInspectRequest(req.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
                        >
                          Process
                        </motion.button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tablet / Desktop Ledger Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1C345E] bg-[#050E1D]/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-4 whitespace-nowrap">Docket No.</th>
                      <th className="py-3 px-4">Applicant &amp; Service</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Updated</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C345E] text-sm">
                    {activeQueue.map((req) => {
                      const citizen = getCitizen(req.citizenId);
                      return (
                        <tr
                          key={req.id}
                          className="hover:bg-[#09172E] transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                            {req.referenceNumber}
                          </td>
                          <td className="py-3.5 px-4 min-w-[200px]">
                            <p className="font-semibold text-white text-[13px]">
                              {citizen ? citizen.getFullName() : 'Unknown Applicant'}
                            </p>
                            <p className="text-xs text-slate-300 mt-0.5">
                              {req.serviceName}{' '}
                              <span className="font-mono text-[10px] text-slate-400 uppercase">
                                [{req.category}]
                              </span>
                            </p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <StatusLabel status={req.status} compact />
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-300 text-right tabular-nums whitespace-nowrap">
                            {formatShortDate(req.updatedAt)}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <motion.button
                              type="button"
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => onInspectRequest(req.id)}
                              className="px-3 py-1 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
                            >
                              Process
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

        {/* Right Column: Category Gauges & Bureau Dispatch */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1C345E] bg-[#050E1D]/60">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
                Distribution
              </p>
              <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
                Volume by Service Category
              </h2>
            </div>

            <div className="p-5 space-y-4">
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
                    <div className="w-full h-1.5 bg-[#050E1D] border border-[#1C345E] rounded-[2px] overflow-hidden">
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

          <section className="bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1C345E] bg-[#050E1D]/60">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FACC15]">
                Bureau Dispatch
              </p>
              <h2 className="font-serif text-lg font-semibold text-white mt-0.5">
                Frontline Workflows
              </h2>
            </div>

            <div className="divide-y divide-[#1C345E]">
              {[
                {
                  code: '01',
                  view: 'new-request' as AppView,
                  icon: FilePlus2,
                  title: 'Encode New Application',
                  desc: 'Log certification, clearance, or permit',
                },
                {
                  code: '02',
                  view: 'track-status' as AppView,
                  icon: ClipboardList,
                  title: 'Update Case Status',
                  desc: 'Review, approve, or release pending items',
                },
                {
                  code: '03',
                  view: 'records' as AppView,
                  icon: FolderArchive,
                  title: 'Directory, Releases & Admin',
                  desc: 'Verify citizen records, OR receipts, and roles',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.view}
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => onNavigate(item.view)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#09172E] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-[10px] text-slate-500 shrink-0">
                        {item.code}
                      </span>
                      <Icon className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-300 truncate mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                  </motion.button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
