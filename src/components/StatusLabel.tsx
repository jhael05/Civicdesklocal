import { RequestStatus } from '../models/types';
import { CheckCircle2, Clock, FileCheck, FileSearch } from 'lucide-react';

interface StatusLabelProps {
  status: RequestStatus;
  compact?: boolean;
}

const STATUS_META: Record<
  RequestStatus,
  { borderClass: string; textClass: string; bgClass: string; icon: typeof Clock }
> = {
  [RequestStatus.Pending]: {
    borderClass: 'border-[#FACC15]/45',
    textClass: 'text-[#FACC15]',
    bgClass: 'bg-[#FACC15]/10',
    icon: Clock,
  },
  [RequestStatus.UnderReview]: {
    borderClass: 'border-sky-400/40',
    textClass: 'text-sky-300',
    bgClass: 'bg-sky-500/10',
    icon: FileSearch,
  },
  [RequestStatus.Approved]: {
    borderClass: 'border-emerald-400/40',
    textClass: 'text-emerald-300',
    bgClass: 'bg-emerald-500/10',
    icon: CheckCircle2,
  },
  [RequestStatus.Released]: {
    borderClass: 'border-white/35',
    textClass: 'text-white',
    bgClass: 'bg-white/10',
    icon: FileCheck,
  },
};

export function StatusLabel({ status, compact = false }: StatusLabelProps) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono uppercase tracking-wider border rounded-[2px] whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      } ${meta.borderClass} ${meta.bgClass} ${meta.textClass}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
