import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { FolderPlus, Trash2 } from 'lucide-react';
import { apiClient } from '../api/client';
import { getApiErrorMessage } from '../api/errors';
import { useAuth } from '../context/useAuth';
import { formatDateTime } from '../utils/date';
import type { Project } from '../types/api';

export function ProjectsPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [projectKey, setProjectKey] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data } = await apiClient.get<Project[]>('/api/projects');
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<Project>('/api/projects', {
        projectKey: projectKey.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim() || null,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setProjectKey('');
      setName('');
      setDescription('');
      setFormError('');
      setShowForm(false);
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Failed to create project'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/api/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    createMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? 'Create and manage team projects'
              : 'Browse projects and jump into their issues (only Admins can create projects)'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <FolderPlus className="h-4 w-4" />
            {showForm ? 'Cancel' : 'New Project'}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Create New Project</h2>

          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="projectKey" className="mb-1 block text-sm font-medium text-slate-700">
                Project Key
              </label>
              <input
                id="projectKey"
                type="text"
                required
                maxLength={10}
                value={projectKey}
                onChange={(e) => setProjectKey(e.target.value.toUpperCase())}
                placeholder="MJ"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="projectName" className="mb-1 block text-sm font-medium text-slate-700">
                Project Name
              </label>
              <input
                id="projectName"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Billing Portal"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="projectDesc" className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="projectDesc"
              rows={2}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional project overview..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      {projectsQuery.isLoading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading projects...</div>
      ) : projectsQuery.isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {getApiErrorMessage(projectsQuery.error, 'Failed to load projects')}
        </div>
      ) : projectsQuery.data?.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No projects yet.{isAdmin ? ' Click "New Project" above to create one.' : ''}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projectsQuery.data?.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                    {project.projectKey}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      title="Delete project"
                      onClick={() => {
                        if (window.confirm(`Delete project "${project.name}" and all its issues?`)) {
                          deleteMutation.mutate(project.id);
                        }
                      }}
                      className="rounded p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-semibold text-slate-900">{project.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {project.description || 'No description provided.'}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  By {project.createdByName} • {formatDateTime(project.createdAt)}
                </span>
                <Link
                  to={`/issues?projectId=${project.id}`}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Issues →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
