import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import { AppView, GoogleMark } from '../components/AppShell';
import { formatCurrency } from '../components/Formatters';
import { AgencyStaff } from '../models/AgencyStaff';
import { SERVICE_CATALOG, ServiceCategory } from '../models/types';

interface HomeViewProps {
  activeStaff: AgencyStaff | null;
  pendingUsersCount: number;
  signingIn: boolean;
  authError: string | null;
  onGoogleSignIn: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  onOpenAdminControl: () => void;
}

const PROCESS_STEPS = [
  {
    num: '01.',
    title: 'Request Intake',
    detail: 'Citizen profile lookup or registration with requirement verification at receiving desks.',
  },
  {
    num: '02.',
    title: 'Document Review',
    detail: 'Assigned processing staff validate supporting records, tax receipts, and endorsements.',
  },
  {
    num: '03.',
    title: 'Officer Approval',
    detail: 'Authorized Processing Officers or Administrators approve verified applications.',
  },
  {
    num: '04.',
    title: 'Official Release',
    detail: 'Completed documents are logged with official receipt numbers and release slips.',
  },
];

export function HomeView({
  activeStaff,
  pendingUsersCount,
  signingIn,
  authError,
  onGoogleSignIn,
  onNavigate,
  onOpenAdminControl,
}: HomeViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'ALL'>('ALL');

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'ALL') return SERVICE_CATALOG;
    return SERVICE_CATALOG.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const isApprovedStaff = activeStaff?.isActiveStaff() ?? false;

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#112240] border border-[#233554] rounded-md p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#FACC15]">
              OFFICE OF PUBLIC SERVICES & CIVIL RECORDS
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance leading-tight">
              Unified Citizen Service & Records Operations Portal
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Process municipal certifications, clearances, business permits, and certified civil registry documents with role-based staff access and real-time case tracking.
            </p>

            {authError && (
              <div
                role="alert"
                className="px-4 py-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-md max-w-xl"
              >
                {authError}
              </div>
            )}

            {!activeStaff ? (
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={onGoogleSignIn}
                  className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
                >
                  <GoogleMark />
                  <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-white bg-[#173054] border border-[#233554] hover:bg-[#1E3A5F] rounded-md transition-colors whitespace-nowrap"
                >
                  <span>About the Agency</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : !isApprovedStaff ? (
              <div className="mt-4 p-4 bg-[#0A192F] border border-[#FACC15]/50 rounded-md max-w-xl space-y-2">
                <div className="flex items-center gap-2 text-[#FACC15]">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <p className="text-sm font-semibold">
                    Account Pending Administrator Approval
                  </p>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Signed in as <span className="font-mono text-white">{activeStaff.email}</span>. An Agency Administrator must assign your staff role (<span className="text-white">Records Clerk</span>, <span className="text-white">Processing Officer</span>, or <span className="text-white">Administrator</span>) before portal operations are unlocked.
                </p>
              </div>
            ) : (
              <div className="pt-2 space-y-3">
                <p className="text-xs text-slate-300">
                  Signed in as{' '}
                  <span className="font-mono text-white">{activeStaff.email}</span> ·{' '}
                  <span className="font-semibold text-[#FACC15]">
                    {activeStaff.getRoleLabel()}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('overview')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>Open Operations Overview</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('new-request')}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-white bg-[#173054] border border-[#233554] hover:bg-[#1E3A5F] rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>File New Request</span>
                  </button>
                  {activeStaff.isAdmin() && (
                    <button
                      type="button"
                      onClick={onOpenAdminControl}
                      className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#FACC15] bg-[#0A192F] border border-[#FACC15]/50 hover:bg-[#173054] rounded-md transition-colors whitespace-nowrap"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>
                        Admin Portal{pendingUsersCount > 0 ? ` (${pendingUsersCount} pending)` : ''}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Highlight Panel */}
          <div className="lg:col-span-4 bg-[#0A192F] border border-[#233554] rounded-md p-5 space-y-4">
            <div className="flex items-center gap-2.5 text-[#FACC15]">
              <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-white">
                Portal Access & Control
              </h2>
            </div>
            <ul className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <li className="pb-2.5 border-b border-[#233554]">
                <span className="font-semibold text-white block">Google-Verified Staff Login</span>
                Only verified Google accounts authorized by the Agency Administrator can access citizen files.
              </li>
              <li className="pb-2.5 border-b border-[#233554]">
                <span className="font-semibold text-white block">Role-Based Permissions</span>
                Administrators control staff activation, role assignments, and case approvals.
              </li>
              <li>
                <span className="font-semibold text-white block">Real-Time Cloud Sync</span>
                All application status changes and official release records synchronize instantly.
              </li>
            </ul>
          </div>
        </div>
      </motion.section>

      {/* Processing Workflow */}
      <section aria-label="Service Workflow" className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-white">
            Standard Processing Workflow
          </h2>
          <span className="text-xs text-slate-400">4-Stage Agency Lifecycle</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROCESS_STEPS.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[#112240] border border-[#233554] rounded-md p-5"
            >
              <span className="font-mono text-sm font-bold text-[#FACC15] tabular-nums">
                {step.num}
              </span>
              <h3 className="font-display text-sm font-semibold text-white mt-2">
                {step.title}
              </h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                {step.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Service Charter & Fee Schedule */}
      <section className="bg-[#112240] border border-[#233554] rounded-md p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#233554]">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Citizen&apos;s Charter & Service Schedule
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Official fees, processing times, and documentary requirements
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0A192F] border border-[#233554] rounded-md">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                selectedCategory === 'ALL'
                  ? 'bg-[#FACC15] text-[#0A192F] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              All Services
            </button>
            {Object.values(ServiceCategory).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#FACC15] text-[#0A192F] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredServices.map((svc) => (
            <motion.div
              key={svc.code}
              layout
              transition={{ duration: 0.18 }}
              className="bg-[#0A192F] border border-[#233554] rounded-md p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-[#FACC15]">
                      {svc.category} · <span className="font-mono">{svc.code}</span>
                    </p>
                    <h3 className="font-display text-sm font-semibold text-white mt-1">
                      {svc.name}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-white tabular-nums whitespace-nowrap">
                    {formatCurrency(svc.fee)}
                  </span>
                </div>

                <ul className="mt-3 space-y-1 text-xs text-slate-300">
                  {svc.requirements.map((req) => (
                    <li key={req} className="flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2.5 border-t border-[#233554] flex items-center justify-between text-xs text-slate-400">
                <span>Standard Turnaround</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {svc.processingDays} {svc.processingDays === 1 ? 'working day' : 'working days'}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
