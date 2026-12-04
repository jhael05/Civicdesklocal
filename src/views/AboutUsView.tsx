import { motion } from 'motion/react';
import { Building2, Clock, Code2, Mail, MapPin, Phone, Shield } from 'lucide-react';

export function AboutUsView() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Header */}
      <section className="bg-[#112240] border border-[#233554] rounded-md p-6 sm:p-8">
        <p className="text-xs font-semibold tracking-wide text-[#FACC15]">
          ABOUT THE AGENCY & SYSTEM
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1.5 tracking-tight">
          Office of Public Services & Civil Records
        </h1>
        <p className="mt-2.5 text-sm text-slate-300 leading-relaxed max-w-3xl">
          CivicDesk is an integrated local government information system built to standardize frontline citizen requests, enforce transparent document tracking, and maintain verifiable release logs under administrator-controlled access.
        </p>
      </section>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-[#112240] border border-[#233554] rounded-md p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">Agency Mandate</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            To deliver timely, accurate, and accountable public documents—including residency and indigency certifications, tax and municipal clearances, business permits, and certified civil registry extracts—to every constituent.
          </p>
        </section>

        <section className="bg-[#112240] border border-[#233554] rounded-md p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">Accountability & Governance</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Every record update and status transition is authenticated through verified Google accounts and logged with the handling officer&apos;s identity, timestamp, and remarks to ensure complete auditability.
          </p>
        </section>
      </div>

      {/* OOP Architecture Section (Helpful for BT302 Defense) */}
      <section className="bg-[#112240] border border-[#233554] rounded-md p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#FACC15]">
          <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-white">
            Object-Oriented System Architecture (BT302)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0A192F] border border-[#233554] rounded-md p-4">
            <p className="font-mono text-xs font-semibold text-[#FACC15]">Citizen</p>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Encapsulates applicant personal details, valid ID reference, district, and directory search matching.
            </p>
          </div>
          <div className="bg-[#0A192F] border border-[#233554] rounded-md p-4">
            <p className="font-mono text-xs font-semibold text-[#FACC15]">ServiceRequest</p>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Manages application state transitions, verified requirements, release slips, and immutable audit logs.
            </p>
          </div>
          <div className="bg-[#0A192F] border border-[#233554] rounded-md p-4">
            <p className="font-mono text-xs font-semibold text-[#FACC15]">AgencyStaff</p>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Models authenticated Google staff accounts and enforces role permissions (Admin, Officer, Clerk).
            </p>
          </div>
          <div className="bg-[#0A192F] border border-[#233554] rounded-md p-4">
            <p className="font-mono text-xs font-semibold text-[#FACC15]">RequestManager</p>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Coordinates real-time Firestore synchronization, summary metrics, and role-gated mutations.
            </p>
          </div>
        </div>
      </section>

      {/* Office Hours & Contact Directory */}
      <section className="bg-[#112240] border border-[#233554] rounded-md p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display font-semibold text-white">Office Location</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Ground Floor, Municipal Civic Hall
            <br />
            Rizal Avenue, Poblacion District 1
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display font-semibold text-white">Service Hours</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Monday to Friday · 8:00 AM – 5:00 PM
            <br />
            No Noon Break (Frontline Windows 1–3)
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display font-semibold text-white">Public Assistance Desk</h3>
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
