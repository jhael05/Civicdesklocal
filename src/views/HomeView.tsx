import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Landmark,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';
import { AppView, GoogleMark } from '../components/AppShell';
import { AgencyStaff } from '../models/AgencyStaff';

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
    num: '01',
    title: 'Request Intake',
    detail: 'Applicant lookup or registration with frontline requirement verification.',
  },
  {
    num: '02',
    title: 'Document Review',
    detail: 'Assigned staff validate supporting records, tax receipts, and endorsements.',
  },
  {
    num: '03',
    title: 'Officer Approval',
    detail: 'Processing Officers or Administrators authorize verified applications.',
  },
  {
    num: '04',
    title: 'Official Release',
    detail: 'Issued documents are logged with OR numbers and printable release slips.',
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
  const isApprovedStaff = activeStaff?.isActiveStaff() ?? false;

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Editorial Civic Broadsheet Masthead */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#1C345E]">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1C345E]">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-[#FACC15]">
                  <Landmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Bureau Circular No. 2026-01</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  OFFICIAL RECORDS &amp; LICENSING
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white tracking-tight leading-[1.12] text-balance">
                Unified Citizen Service &amp; Civil Records Registry
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Official municipal operations system for processing certifications, tax and good standing clearances, business permits, and certified registry extracts under administrator-governed Google staff authentication.
              </p>
            </div>

            <div className="space-y-4">
              {authError && (
                <div
                  role="alert"
                  className="px-4 py-3 text-xs text-red-200 bg-red-950/70 border border-red-700/60 rounded-[2px]"
                >
                  {authError}
                </div>
              )}

              {!activeStaff ? (
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={signingIn}
                    onClick={onGoogleSignIn}
                    className="inline-flex items-center justify-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <GoogleMark />
                    <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('tariff')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <ScrollText className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                    <span>Public Service Tariff</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('about')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-medium text-slate-200 bg-[#050E1D] border border-[#1C345E] hover:border-[#FACC15] hover:text-white rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <span>Agency Charter &amp; Mandate</span>
                    <ArrowRight className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                  </motion.button>
                </div>
              ) : !isApprovedStaff ? (
                <div className="p-4 bg-[#050E1D] border border-[#FACC15]/50 rounded-[2px] space-y-2">
                  <div className="flex items-center gap-2 text-[#FACC15]">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <p className="text-sm font-semibold">
                      Account Pending Administrator Approval
                    </p>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Authenticated as <span className="font-mono text-white break-all">{activeStaff.email}</span>. An Agency Administrator must assign your operational role (<span className="text-white">Records Clerk</span>, <span className="text-white">Processing Officer</span>, or <span className="text-white">Administrator</span>) before internal ledgers are unlocked.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 pt-2 border-t border-[#1C345E]">
                  <p className="font-mono text-xs text-slate-300 break-words">
                    ACTIVE OFFICER: <span className="text-white">{activeStaff.email}</span>{' '}
                    <span className="text-[#FACC15]">[{activeStaff.getRoleLabel()}]</span>
                  </p>
                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onNavigate('overview')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors whitespace-nowrap"
                    >
                      <span>Open Bureau Overview</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onNavigate('new-request')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
                    >
                      <span>Encode Application</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onNavigate('tariff')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium text-white bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
                    >
                      <ScrollText className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                      <span>Public Service Tariff</span>
                    </motion.button>
                    {activeStaff.isAdmin() && (
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onOpenAdminControl}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#FACC15] bg-[#050E1D] border border-[#FACC15]/50 hover:bg-[#0F2242] rounded-[2px] transition-colors whitespace-nowrap"
                      >
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>
                          Admin Control{pendingUsersCount > 0 ? ` (${pendingUsersCount} pending)` : ''}
                        </span>
                      </motion.button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Architectural Ledger Grid: 4-Stage Index */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="px-5 py-3.5 border-b border-[#1C345E] bg-[#050E1D]/60 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300">
                Processing Protocol
              </span>
              <span className="font-mono text-[11px] text-[#FACC15]">4 STAGES</span>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 divide-[#1C345E]">
              {PROCESS_STEPS.map((step, idx) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: idx * 0.04 }}
                  className="p-5 sm:odd:border-r sm:[&:nth-child(-n+2)]:border-b border-[#1C345E] hover:bg-[#09172E] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                      STAGE {step.num}
                    </span>
                    <span className="w-1.5 h-1.5 bg-[#1C345E]" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-sm text-white">{step.title}</h2>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
