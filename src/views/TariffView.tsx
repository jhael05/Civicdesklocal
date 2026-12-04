import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, FileCheck2, ScrollText } from 'lucide-react';
import { formatCurrency } from '../components/Formatters';
import { SERVICE_CATALOG, ServiceCategory } from '../models/types';

interface TariffViewProps {
  onRequestService: (serviceCode: string) => void;
}

export function TariffView({ onRequestService }: TariffViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'ALL'>('ALL');

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'ALL') return SERVICE_CATALOG;
    return SERVICE_CATALOG.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 sm:space-y-8"
    >
      {/* Editorial Tariff Header */}
      <section className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] p-5 sm:p-8 lg:p-10">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FACC15]">
          <ScrollText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Public Service Tariff</span>
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-white mt-2 tracking-tight">
          Citizen&apos;s Charter &amp; Fee Schedule
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          Official municipal schedule of issuable certifications, clearances, permits, and civil registry extracts. Select any document below to begin a request with its assessed fee and documentary checklist preloaded.
        </p>
      </section>

      {/* Official Tariff & Service Schedule Ledger */}
      <section className="bg-[#071326] border border-[#1C345E] rounded-[2px] overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-[#1C345E] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
              Service Classification Filter
            </span>
            <span className="font-mono text-[11px] px-2 py-0.5 bg-[#050E1D] border border-[#1C345E] text-[#FACC15] rounded-[2px] tabular-nums">
              {filteredServices.length} {filteredServices.length === 1 ? 'SERVICE' : 'SERVICES'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#050E1D] border border-[#1C345E] rounded-[2px] self-start lg:self-auto">
            {(['ALL', ...Object.values(ServiceCategory)] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                    active ? 'text-[#050E1D] font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tariff-charter-tab"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-[#FACC15] rounded-[2px]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">
                    {cat === 'ALL' ? 'All Services' : cat}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Ledger Rows (< md) */}
        <div className="md:hidden divide-y divide-[#1C345E]">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((svc) => (
              <motion.div
                key={svc.code}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] text-[#FACC15]">
                      {svc.code} · {svc.category}
                    </p>
                    <h2 className="text-sm font-semibold text-white mt-0.5">
                      {svc.name}
                    </h2>
                  </div>
                  <span className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                    {formatCurrency(svc.fee)}
                  </span>
                </div>
                <ul className="space-y-1 text-xs text-slate-300">
                  {svc.requirements.map((req) => (
                    <li key={req} className="flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#1C345E]/60">
                  <p className="font-mono text-[11px] text-slate-400">
                    Turnaround: {svc.processingDays} {svc.processingDays === 1 ? 'working day' : 'working days'}
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onRequestService(svc.code)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Request</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Desktop / Tablet Structured Tariff Ledger */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1C345E] bg-[#050E1D]/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3 px-5 whitespace-nowrap">Code</th>
                <th className="py-3 px-5">Service &amp; Category</th>
                <th className="py-3 px-5">Documentary Requirements</th>
                <th className="py-3 px-5 whitespace-nowrap">Turnaround</th>
                <th className="py-3 px-5 text-right whitespace-nowrap">Assessed Fee</th>
                <th className="py-3 px-5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C345E] text-sm">
              <AnimatePresence mode="popLayout">
                {filteredServices.map((svc) => (
                  <motion.tr
                    key={svc.code}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => onRequestService(svc.code)}
                    className="cursor-pointer hover:bg-[#09172E] transition-colors align-top"
                  >
                    <td className="py-4 px-5 font-mono text-xs font-semibold text-[#FACC15] tabular-nums whitespace-nowrap">
                      {svc.code}
                    </td>
                    <td className="py-4 px-5 min-w-[210px]">
                      <p className="font-semibold text-white">{svc.name}</p>
                      <p className="font-mono text-[11px] text-slate-400 mt-0.5 uppercase">
                        {svc.category}
                      </p>
                    </td>
                    <td className="py-4 px-5">
                      <ul className="space-y-1 text-xs text-slate-300">
                        {svc.requirements.map((req) => (
                          <li key={req} className="flex items-center gap-1.5">
                            <FileCheck2 className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-4 px-5 font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                      {svc.processingDays} {svc.processingDays === 1 ? 'working day' : 'working days'}
                    </td>
                    <td className="py-4 px-5 font-mono text-sm font-semibold text-white text-right tabular-nums whitespace-nowrap">
                      {formatCurrency(svc.fee)}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onRequestService(svc.code);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors"
                      >
                        <span>Request</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </motion.button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </section>
    </motion.div>
  );
}
