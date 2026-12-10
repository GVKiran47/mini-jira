import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { AlertCircle, CheckCircle2, Clock, Layers } from 'lucide-react';
import { apiClient } from '../api/client';
import { getApiErrorMessage } from '../api/errors';
import { PriorityBadge, StatusBadge } from '../components/IssueBadges';
import { formatDateTime } from '../utils/date';
import type { DashboardSummary, Issue, IssuePriority, IssueStatus, PageResponse } from '../types/api';

const STATUS_ROWS: { key: IssueStatus; label: string; barColor: string }[] = [
  { key: 'OPEN', label: 'Open', barColor: 'bg-blue-500' },
  { key: 'IN_PROGRESS', label: 'In Progress', barColor: 'bg-amber-500' },
  { key: 'DONE', label: 'Done', barColor: 'bg-emerald-500' },
];

const PRIORITY_ROWS: { key: IssuePriority; label: string; barColor: string }[] = [
  { key: 'HIGH', label: 'High', barColor: 'bg-rose-500' },
  { key: 'MEDIUM', label: 'Medium', barColor: 'bg-orange-400' },
  { key: 'LOW', label: 'Low', barColor: 'bg-slate-400' },
];

export function DashboardPage() {
  const summaryQuery = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: async () => {
      const { data } = await apiClient.get<DashboardSummary>('/api/dashboard/summary');
      return data;
    },
  });

  const recentIssuesQuery = useQuery({
    queryKey: ['issues', 'recent'],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<Issue>>('/api/issues', {
        params: { page: 0, size: 5, sort: 'createdAt,desc' },
      });
      return data;
    },
  });

  if (summaryQuery.isLoading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading dashboard...</div>;
  }

  if (summaryQuery.isError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {getApiErrorMessage(summaryQuery.error, 'Failed to load dashboard summary')}
      </div>
    );
  }

  const summary = summaryQuery.data!;
  const total = summary.totalIssues;

  const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Summary Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Overview of all team issues by status and priority</p>
        </div>
        <Link
          to="/issues"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          View All Issues
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/issues"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Total Issues</span>
            <Layers className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{total}</p>
        </Link>

        <Link
          to="/issues?status=OPEN"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Open</span>
            <AlertCircle className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-blue-700">{summary.byStatus.OPEN ?? 0}</p>
        </Link>

        <Link
          to="/issues?status=IN_PROGRESS"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-amber-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">In Progress</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-amber-700">{summary.byStatus.IN_PROGRESS ?? 0}</p>
        </Link>

        <Link
          to="/issues?status=DONE"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Done</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{summary.byStatus.DONE ?? 0}</p>
        </Link>
      </div>

      {/* Breakdowns */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Issues by Status</h2>
          <div className="space-y-4">
            {STATUS_ROWS.map((row) => {
              const count = summary.byStatus[row.key] ?? 0;
              return (
                <div key={row.key}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{row.label}</span>
                    <span className="text-slate-500">
                      {count} ({pct(count)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${row.barColor}`}
                      style={{ width: `${pct(count)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Issues by Priority</h2>
          <div className="space-y-4">
            {PRIORITY_ROWS.map((row) => {
              const count = summary.byPriority[row.key] ?? 0;
              return (
                <div key={row.key}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{row.label}</span>
                    <span className="text-slate-500">
                      {count} ({pct(count)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${row.barColor}`}
                      style={{ width: `${pct(count)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Issues */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Issues</h2>
          <Link to="/issues" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all →
          </Link>
        </div>

        {recentIssuesQuery.isLoading ? (
          <div className="p-6 text-sm text-slate-500">Loading recent issues...</div>
        ) : recentIssuesQuery.data?.content.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">
            No issues yet. Create a project and report your first issue!
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentIssuesQuery.data?.content.map((issue) => (
              <li key={issue.id} className="transition hover:bg-slate-50">
                <Link
                  to={`/issues/${issue.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">
                        {issue.projectKey}
                      </span>
                      <span className="truncate font-medium text-slate-900">{issue.title}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {issue.projectName} • Updated {formatDateTime(issue.updatedAt)}
                      {issue.assigneeName ? ` • Assigned to ${issue.assigneeName}` : ' • Unassigned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={issue.priority} />
                    <StatusBadge status={issue.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
