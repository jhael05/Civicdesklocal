import { motion } from 'motion/react';
import { Building2, Clock, Mail, MapPin, Phone, Shield } from 'lucide-react';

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
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FACC15]">
            <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Institutional Charter &amp; Mandate</span>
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
