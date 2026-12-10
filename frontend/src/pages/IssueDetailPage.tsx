import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, MessageSquare, Trash2 } from 'lucide-react';
import { apiClient } from '../api/client';
import { getApiErrorMessage } from '../api/errors';
import { useAuth } from '../context/useAuth';
import { PriorityBadge, StatusBadge } from '../components/IssueBadges';
import { formatDateTime } from '../utils/date';
import type { Comment, Issue, IssuePriority, IssueStatus, User } from '../types/api';

function IssueEditForm({ issue }: { issue: Issue }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(issue.title);
  const [description, setDescription] = useState(issue.description ?? '');
  const [status, setStatus] = useState<IssueStatus>(issue.status);
  const [priority, setPriority] = useState<IssuePriority>(issue.priority);
  const [updateError, setUpdateError] = useState('');
  const [updateSaved, setUpdateSaved] = useState(false);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.patch<Issue>(`/api/issues/${issue.id}`, {
        title: title.trim(),
        description,
        status,
        priority,
      });
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['issue', String(issue.id)], updated);
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setUpdateError('');
      setUpdateSaved(true);
      window.setTimeout(() => setUpdateSaved(false), 2500);
    },
    onError: (err) => {
      setUpdateError(getApiErrorMessage(err, 'Failed to update issue'));
    },
  });

  const handleUpdateSubmit = (e: FormEvent) => {
    e.preventDefault();
    setUpdateError('');
    updateMutation.mutate();
  };

  return (
    <form onSubmit={handleUpdateSubmit} className="mt-4 space-y-4">
      {updateError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {updateError}
        </div>
      )}
      {updateSaved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Issue updated.
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Title</label>
        <input
          type="text"
          required
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Description</label>
        <textarea
          rows={4}
          maxLength={4000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="No description provided."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as IssueStatus)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as IssuePriority)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

export function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAdmin } = useAuth();

  const [commentBody, setCommentBody] = useState('');
  const [commentError, setCommentError] = useState('');

  const issueQuery = useQuery({
    queryKey: ['issue', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Issue>(`/api/issues/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });

  const commentsQuery = useQuery({
    queryKey: ['comments', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Comment[]>(`/api/issues/${id}/comments`);
      return data;
    },
    enabled: Boolean(id),
  });

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await apiClient.get<User[]>('/api/users');
      return data;
    },
    enabled: isAdmin,
  });

  const assignMutation = useMutation({
    mutationFn: async (assigneeId: number | null) => {
      const { data } = await apiClient.patch<Issue>(`/api/issues/${id}/assign`, { assigneeId });
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['issue', id], updated);
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiClient.delete(`/api/issues/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      navigate('/issues', { replace: true });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<Comment>(`/api/issues/${id}/comments`, {
        body: commentBody.trim(),
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      setCommentBody('');
      setCommentError('');
    },
    onError: (err) => {
      setCommentError(getApiErrorMessage(err, 'Failed to post comment'));
    },
  });

  if (issueQuery.isLoading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading issue...</div>;
  }

  if (issueQuery.isError || !issueQuery.data) {
    return (
      <div className="space-y-4">
        <Link to="/issues" className="inline-flex items-center gap-1 text-sm text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Back to issues
        </Link>
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {getApiErrorMessage(issueQuery.error, 'Issue not found')}
        </div>
      </div>
    );
  }

  const issue = issueQuery.data;
  const canEdit = isAdmin || (issue.assigneeId !== null && issue.assigneeId === user?.id);

  const handleCommentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setCommentError('');
    commentMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/issues"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to issues
        </Link>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Delete this issue permanently?')) {
                deleteMutation.mutate();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete Issue
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Issue Details + Edit + Comments */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                {issue.projectKey}-{issue.id}
              </span>
              <span className="text-xs text-slate-500">{issue.projectName}</span>
              <PriorityBadge priority={issue.priority} />
              <StatusBadge status={issue.status} />
            </div>

            {canEdit ? (
              <IssueEditForm key={`${issue.id}-${issue.updatedAt}`} issue={issue} />
            ) : (
              <div className="mt-4 space-y-3">
                <h1 className="text-xl font-bold text-slate-900">{issue.title}</h1>
                <p className="whitespace-pre-wrap text-sm text-slate-700">
                  {issue.description || 'No description provided.'}
                </p>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  Only an Admin or the assigned user can edit this issue&apos;s status or details.
                </p>
              </div>
            )}
          </section>

          {/* Comments Section */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-slate-500" />
              <h2 className="text-base font-semibold text-slate-900">
                Comments ({commentsQuery.data?.length ?? 0})
              </h2>
            </div>

            {commentsQuery.isLoading ? (
              <p className="text-sm text-slate-500">Loading comments...</p>
            ) : commentsQuery.data?.length === 0 ? (
              <p className="text-sm text-slate-500">No comments yet. Start the discussion below.</p>
            ) : (
              <ul className="space-y-3">
                {commentsQuery.data?.map((comment) => (
                  <li
                    key={comment.id}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">{comment.authorName}</span>
                      <span>{formatDateTime(comment.createdAt)}</span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm text-slate-700">
                      {comment.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleCommentSubmit} className="space-y-2 border-t border-slate-100 pt-4">
              {commentError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {commentError}
                </div>
              )}
              <textarea
                rows={3}
                required
                maxLength={2000}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Add a comment..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={commentMutation.isPending}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {commentMutation.isPending ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right: Metadata & Admin Assignment */}
        <aside className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Details
            </h2>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Assignee</dt>
                {isAdmin ? (
                  <dd className="mt-1">
                    <select
                      value={issue.assigneeId ?? ''}
                      disabled={assignMutation.isPending}
                      onChange={(e) => {
                        const val = e.target.value;
                        assignMutation.mutate(val ? Number(val) : null);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Unassigned</option>
                      {usersQuery.data?.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.role})
                        </option>
                      ))}
                    </select>
                  </dd>
                ) : (
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {issue.assigneeName ?? 'Unassigned'}
                  </dd>
                )}
              </div>

              <div>
                <dt className="text-xs text-slate-500">Reporter</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{issue.reporterName}</dd>
              </div>

              <div>
                <dt className="text-xs text-slate-500">Created</dt>
                <dd className="mt-0.5 text-slate-700">{formatDateTime(issue.createdAt)}</dd>
              </div>

              <div>
                <dt className="text-xs text-slate-500">Last Updated</dt>
                <dd className="mt-0.5 text-slate-700">{formatDateTime(issue.updatedAt)}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
