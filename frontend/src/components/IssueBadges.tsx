import type { IssuePriority, IssueStatus, Role } from '../types/api';

const STATUS_STYLES: Record<IssueStatus, string> = {
  OPEN: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  DONE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

const STATUS_LABELS: Record<IssueStatus, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};

const PRIORITY_STYLES: Record<IssuePriority, string> = {
  LOW: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  MEDIUM: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  HIGH: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export function StatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${PRIORITY_STYLES[priority]}`}
    >
      {priority}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const style =
    role === 'ADMIN'
      ? 'bg-purple-50 text-purple-700 ring-purple-600/20'
      : 'bg-slate-100 text-slate-700 ring-slate-500/20';

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      {role}
    </span>
  );
}
