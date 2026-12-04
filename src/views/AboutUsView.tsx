import { motion } from 'motion/react';
import { Building2, Clock, Code2, Mail, MapPin, Phone, Shield } from 'lucide-react';

const ARCHITECTURE_MODELS = [
  {
    plate: 'CLASS 01',
    name: 'Citizen',
    desc: 'Encapsulates applicant identity, valid ID reference, district residency, contact mutation rules, and directory search matching.',
  },
  {
    plate: 'CLASS 02',
    name: 'ServiceRequest',
    desc: 'Enforces stage transition state machine, requirement checklists, official release slips, and immutable chronological audit logs.',
  },
  {
    plate: 'CLASS 03',
    name: 'AgencyStaff',
    desc: 'Models Google-authenticated personnel accounts and encapsulates role-gated permissions (Administrator, Officer, Clerk).',
  },
  {
    plate: 'CLASS 04',
    name: 'RequestManager',
    desc: 'Orchestrates real-time Firestore listeners, summary aggregation, sequence numbering, and Admin access controls.',
  },
];

export function AboutUsView() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 sm:space-y-8"
    >
      {/* Editorial Charter Header */}
      <section className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px]">
        <div className="p-5 sm:p-8 lg:p-10 border-b border-[#1C345E]">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FACC15]">
            § Institutional Charter &amp; System Blueprint
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-white mt-2 tracking-tight">
            Office of Public Services &amp; Civil Records
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
            CivicDesk is an integrated local government information system built to standardize frontline citizen requests, enforce transparent document tracking, and maintain verifiable release logs under administrator-controlled access.
          </p>
        </div>

        {/* Two-Column Mandate & Governance Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#1C345E]">
          <div className="p-5 sm:p-7 space-y-2.5">
            <div className="flex items-center gap-2 text-[#FACC15]">
              <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h2 className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
                Agency Mandate
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              To deliver timely, accurate, and accountable public documents—including residency and indigency certifications, tax and municipal clearances, business permits, and certified civil registry extracts—to every constituent.
            </p>
          </div>

          <div className="p-5 sm:p-7 space-y-2.5">
            <div className="flex items-center gap-2 text-[#FACC15]">
              <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h2 className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
                Accountability &amp; Governance
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Every record update and status transition is authenticated through verified Google accounts and logged with the handling officer&apos;s identity, timestamp, and remarks to ensure complete auditability.
            </p>
          </div>
        </div>
      </section>

      {/* OOP Architecture Blueprint Plates */}
      <section className="bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1C345E] flex flex-wrap items-center justify-between gap-2 bg-[#050E1D]/60">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-white">
              Object-Oriented Architecture (BT302)
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-400 uppercase">
            Domain Model Specification
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-[#1C345E]">
          {ARCHITECTURE_MODELS.map((item, idx) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: idx * 0.04 }}
              className="p-5 sm:odd:border-r lg:border-r lg:last:border-r-0 sm:[&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0 border-[#1C345E] hover:bg-[#09172E] transition-colors space-y-2"
            >
              <p className="font-mono text-[10px] tracking-widest text-slate-400">
                {item.plate}
              </p>
              <p className="font-mono text-sm font-semibold text-[#FACC15]">
                {item.name}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Office Hours & Contact Directory Strip */}
      <section className="bg-[#071326] border border-[#1C345E] rounded-[2px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 divide-y sm:divide-y-0 md:divide-x divide-[#1C345E] text-sm">
        <div className="p-5 sm:p-6 space-y-1.5 sm:border-r md:border-r-0 sm:border-b md:border-b-0 border-[#1C345E]">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
              Office Location
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Ground Floor, Municipal Civic Hall
            <br />
            Rizal Avenue, Poblacion District 1
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-1.5 sm:border-b md:border-b-0 border-[#1C345E]">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
              Service Hours
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Monday to Friday · 8:00 AM – 5:00 PM
            <br />
            No Noon Break (Frontline Windows 1–3)
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-1.5 sm:col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
              Public Assistance Desk
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Tel: <span className="font-mono text-white">(02) 8555-0148</span>
            <br />
            <span className="inline-flex items-center gap-1 mt-0.5">
              <Mail className="w-3 h-3 text-[#FACC15]" aria-hidden="true" />
              <span>records@civicdesk.gov.local</span>
            </span>
          </p>
        </div>
      </section>
    </motion.div>
  );
}
