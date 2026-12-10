import { useEffect, useState, type FormEvent } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { apiClient } from '../api/client';
import { getApiErrorMessage } from '../api/errors';
import { useAuth } from '../context/useAuth';
import { PriorityBadge, StatusBadge } from '../components/IssueBadges';
import { formatDateTime } from '../utils/date';
import type {
  Issue,
  IssuePriority,
  IssueStatus,
  PageResponse,
  Project,
  User,
} from '../types/api';

const PAGE_SIZE = 10;

export function IssuesPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter & pagination state (seeded from URL params when navigating from Dashboard/Projects)
  const [projectId, setProjectId] = useState(searchParams.get('projectId') ?? '');
  const [status, setStatus] = useState<IssueStatus | ''>(
    (searchParams.get('status') as IssueStatus | null) ?? ''
  );
  const [priority, setPriority] = useState<IssuePriority | ''>(
    (searchParams.get('priority') as IssuePriority | null) ?? ''
  );
  const [assigneeId, setAssigneeId] = useState(searchParams.get('assigneeId') ?? '');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchInput);
  const [sort, setSort] = useState('createdAt,desc');
  const [page, setPage] = useState(0);

  // Create issue form state
  const [showCreate, setShowCreate] = useState(false);
  const [newProjectId, setNewProjectId] = useState(searchParams.get('projectId') ?? '');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState<IssuePriority>('MEDIUM');
  const [newAssigneeId, setNewAssigneeId] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data } = await apiClient.get<Project[]>('/api/projects');
      return data;
    },
  });

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await apiClient.get<User[]>('/api/users');
      return data;
    },
  });

  const issuesQuery = useQuery({
    queryKey: ['issues', { projectId, status, priority, assigneeId, debouncedSearch, sort, page }],
    queryFn: async () => {
      const params: Record<string, string | number> = {
        page,
        size: PAGE_SIZE,
        sort,
      };
      if (projectId) params.projectId = Number(projectId);
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (assigneeId) params.assigneeId = Number(assigneeId);
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

      const { data } = await apiClient.get<PageResponse<Issue>>('/api/issues', { params });
      return data;
    },
    placeholderData: keepPreviousData,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload: {
        projectId: number;
        title: string;
        description: string | null;
        priority: IssuePriority;
        assigneeId?: number;
      } = {
        projectId: Number(newProjectId),
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        priority: newPriority,
      };
      if (isAdmin && newAssigneeId) {
        payload.assigneeId = Number(newAssigneeId);
      }
      const { data } = await apiClient.post<Issue>('/api/issues', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setNewTitle('');
      setNewDescription('');
      setNewPriority('MEDIUM');
      setNewAssigneeId('');
      setFormError('');
      setShowCreate(false);
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Failed to create issue'));
    },
  });

  const clearFilters = () => {
    setProjectId('');
    setStatus('');
    setPriority('');
    setAssigneeId('');
    setSearchInput('');
    setDebouncedSearch('');
    setSort('createdAt,desc');
    setPage(0);
    setSearchParams({});
  };

  const hasFilters = Boolean(projectId || status || priority || assigneeId || searchInput);

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newProjectId) {
      setFormError('Please select a project.');
      return;
    }
    createMutation.mutate();
  };

  const issuesPage = issuesQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Issues</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and track bugs and tasks across projects
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!newProjectId && projectsQuery.data && projectsQuery.data.length > 0) {
              setNewProjectId(String(projectsQuery.data[0].id));
            }
            setShowCreate((v) => !v);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          {showCreate ? 'Cancel' : 'New Issue'}
        </button>
      </div>

      {/* Create Issue Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-base font-semibold text-slate-900">Report New Issue</h2>

          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Project</label>
              <select
                required
                value={newProjectId}
                onChange={(e) => setNewProjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Select project...</option>
                {projectsQuery.data?.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.projectKey}] {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as IssuePriority)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </div>

            {isAdmin && (
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Assignee (Optional)
                </label>
                <select
                  value={newAssigneeId}
                  onChange={(e) => setNewAssigneeId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {usersQuery.data?.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
            <input
              type="text"
              required
              maxLength={200}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Short summary of the bug or task"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              maxLength={4000}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Steps to reproduce or acceptance criteria..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Issue'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title or description..."
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setPage(0);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Projects</option>
            {projectsQuery.data?.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.projectKey}] {p.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as IssueStatus | '');
              setPage(0);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value as IssuePriority | '');
              setPage(0);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Priorities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(0);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="createdAt,desc">Newest First</option>
            <option value="createdAt,asc">Oldest First</option>
            <option value="updatedAt,desc">Recently Updated</option>
            <option value="title,asc">Title (A–Z)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>Assignee:</span>
            <select
              value={assigneeId}
              onChange={(e) => {
                setAssigneeId(e.target.value);
                setPage(0);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Anyone</option>
              {usersQuery.data?.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Issues List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {issuesQuery.isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading issues...</div>
        ) : issuesQuery.isError ? (
          <div className="p-6 text-sm text-rose-700">
            {getApiErrorMessage(issuesQuery.error, 'Failed to load issues')}
          </div>
        ) : issuesPage?.content.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No issues match your current filters.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {issuesPage?.content.map((issue) => (
              <li key={issue.id} className="transition hover:bg-slate-50">
                <Link
                  to={`/issues/${issue.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                        {issue.projectKey}-{issue.id}
                      </span>
                      <span className="truncate font-semibold text-slate-900">{issue.title}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {issue.projectName} • Reporter: {issue.reporterName} •{' '}
                      {issue.assigneeName ? `Assignee: ${issue.assigneeName}` : 'Unassigned'} •{' '}
                      Updated {formatDateTime(issue.updatedAt)}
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

        {/* Pagination Footer */}
        {issuesPage && issuesPage.totalElements > 0 && (
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
            <span>
              Showing page <strong>{issuesPage.page + 1}</strong> of{' '}
              <strong>{Math.max(issuesPage.totalPages, 1)}</strong> ({issuesPage.totalElements}{' '}
              total issues)
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={issuesPage.page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={issuesPage.last}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
