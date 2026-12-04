import { RequestStatus } from '../models/types';
import { CheckCircle2, Clock, FileCheck, FileSearch } from 'lucide-react';

interface StatusLabelProps {
  status: RequestStatus;
  compact?: boolean;
}

const STATUS_META: Record<
  RequestStatus,
  { colorClass: string; icon: typeof Clock }
> = {
  [RequestStatus.Pending]: {
    colorClass: 'text-[#FACC15]',
    icon: Clock,
  },
  [RequestStatus.UnderReview]: {
    colorClass: 'text-sky-300',
    icon: FileSearch,
  },
  [RequestStatus.Approved]: {
    colorClass: 'text-emerald-300',
    icon: CheckCircle2,
  },
  [RequestStatus.Released]: {
    colorClass: 'text-white',
    icon: FileCheck,
  },
};

export function StatusLabel({ status, compact = false }: StatusLabelProps) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
        compact ? 'text-xs' : 'text-[13px]'
      } ${meta.colorClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
