"use client";

import { useEffect, useState } from 'react';

type Company = {
  id: string;
  name: string;
  projectTitle: string | null;
  createdAt?: string;
};

type Supervisor = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
};

type ProjectItem = {
  id: string;
  projectTitle: string | null;
  createdAt: string;
  company: { id: string; name: string };
  ppSupervisor?: { id: string; name: string } | null;
};

export default function ProjectsPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingSupervisors, setLoadingSupervisors] = useState(false);
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [supervisorsError, setSupervisorsError] = useState<string | null>(null);
  const [selectedSupervisor, setSelectedSupervisor] = useState<string>("");
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");
  const [projectTitle, setProjectTitle] = useState<string>("");
  const [awardLetter, setAwardLetter] = useState<File | null>(null);
  const [acceptanceLetter, setAcceptanceLetter] = useState<File | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  async function fetchCompanies() {
    try {
      setCompaniesLoading(true);
      // companies only used for the select list
      const res = await fetch('/api/companies');
      if (!res.ok) {
        const raw = await res.text().catch(() => '');
        let reason = 'Failed to load projects';
        try {
          const payload = raw ? JSON.parse(raw) : {};
          if (payload?.error) reason = payload.error;
        } catch {}
        throw new Error(reason);
      }
      const data = await res.json();
      setCompanies(Array.isArray(data.companies) ? data.companies : []);
    } catch (e: unknown) {
      // ignore companies error for table; it's only for select
    }
    finally {
      setCompaniesLoading(false);
    }
  }

  async function fetchProjects() {
    try {
      setProjectsLoading(true);
      setProjectsError(null);
      const res = await fetch('/api/projects', { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error('Failed to fetch projects', res.status, errText);
        setProjects([]);
        setProjectsError('Unable to load projects. Please try again.');
        return;
      }
      const data = await res.json().catch(() => null) as { ok?: boolean; projects?: ProjectItem[] } | null;
      if (data?.ok && Array.isArray(data.projects)) {
        setProjects(data.projects);
      } else {
        setProjects([]);
        setProjectsError('Invalid projects response.');
      }
    } catch (e) {
      console.error('Failed to fetch projects', e);
      setProjects([]);
      setProjectsError('Failed to fetch projects.');
    } finally {
      setProjectsLoading(false);
    }
  }

  function withTimeout(ms: number) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ms);
    return { controller, cleanup: () => clearTimeout(timeout) };
  }

  async function fetchSupervisors() {
    setLoadingSupervisors(true);
    setSupervisorsError(null);
    const { controller, cleanup } = withTimeout(10000);
    try {
      const response = await fetch('/api/pp-supervisors', { signal: controller.signal, headers: { Accept: 'application/json' } });
      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        console.error('Failed to fetch supervisors:', response.status, errText);
        setSupervisorsError('Unable to load supervisors. Please try again.');
        return;
      }
      const data = await response.json().catch(() => null) as { ok?: boolean; supervisors?: Supervisor[] } | null;
      if (data?.ok && Array.isArray(data.supervisors)) {
        setSupervisors(data.supervisors.filter(s => s.isActive));
      } else {
        setSupervisorsError('Supervisors response malformed.');
      }
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') setSupervisorsError('Supervisors request timed out.');
      else setSupervisorsError('Failed to fetch supervisors.');
    } finally {
      cleanup();
      setLoadingSupervisors(false);
    }
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Projects</h1>
          <p className="text-gray-600">List of company project titles.</p>
        </div>
        <button
          type="button"
          className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800"
          onClick={() => {
            setSelectedSupervisor("");
            setAwardLetter(null);
            setAcceptanceLetter(null);
            setSelectedCompanyId("");
            setProjectTitle("");
            void fetchCompanies();
            void fetchSupervisors();
            setIsOpen(true);
          }}
        >
          Add Project
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setIsOpen(false);
              setSelectedSupervisor("");
              setAwardLetter(null);
              setAcceptanceLetter(null);
              setSelectedCompanyId("");
              setProjectTitle("");
            }}
          />
          <div className="relative z-10 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Add Project</h2>
              <button
                type="button"
                className="rounded-md px-2 py-1 text-gray-600 hover:bg-gray-100"
                onClick={() => {
                  setIsOpen(false);
                  setSelectedSupervisor("");
                  setAwardLetter(null);
                  setAcceptanceLetter(null);
                  setSelectedCompanyId("");
                  setProjectTitle("");
                }}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="mt-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    setSaving(true);
                    const form = new FormData();
                    form.set('companyId', selectedCompanyId);
                    if (projectTitle.trim()) form.set('projectTitle', projectTitle.trim());
                    if (selectedSupervisor.trim()) form.set('ppSupervisorId', selectedSupervisor.trim());
                    if (awardLetter) form.set('awardLetter', awardLetter);
                    if (acceptanceLetter) form.set('acceptanceLetter', acceptanceLetter);

                    const res = await fetch('/api/projects', {
                      method: 'POST',
                      body: form,
                    });
                    if (!res.ok) {
                      const errText = await res.text().catch(() => '');
                      console.error('Failed to create project', res.status, errText);
                      return;
                    }
                    await fetchProjects();
                    setIsOpen(false);
                    setSelectedSupervisor("");
                    setAwardLetter(null);
                    setAcceptanceLetter(null);
                    setSelectedCompanyId("");
                    setProjectTitle("");
                  } catch (err) {
                    console.error('Error creating project:', err);
                  } finally {
                    setSaving(false);
                  }
                }}
                className="grid gap-3"
              >
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Company</span>
                  <select
                    className="rounded-md border border-gray-300 px-3 py-2 bg-white"
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    disabled={companiesLoading}
                  >
                    <option value="">Select a company</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  {companiesLoading && <span className="text-xs text-gray-500">Loading companies...</span>}
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Project Title</span>
                  <input
                    className="rounded-md border border-gray-300 px-3 py-2"
                    placeholder="e.g. Science Complex Renovation"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Physical Planning Supervisor</span>
                  <select
                    className="rounded-md border border-gray-300 px-3 py-2 bg-white"
                    value={selectedSupervisor}
                    onChange={(e) => setSelectedSupervisor(e.target.value)}
                    disabled={loadingSupervisors}
                  >
                    <option value="">Select a supervisor</option>
                    {supervisors.map((supervisor) => (
                      <option key={supervisor.id} value={supervisor.id}>
                        {supervisor.name}
                      </option>
                    ))}
                  </select>
                  {loadingSupervisors && <span className="text-xs text-gray-500">Loading supervisors...</span>}
                  {!loadingSupervisors && supervisors.length === 0 && (
                    <span className="text-xs text-gray-500">No active supervisors found</span>
                  )}
                </label>
                <div className="grid gap-1">
                  <span className="text-sm text-gray-700">Upload Award Letter (PDF/Image)</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="rounded-md border border-gray-500 px-3 py-2"
                    onChange={(e) => setAwardLetter(e.target.files?.[0] ?? null)}
                  />
                  {awardLetter && (
                    <div className="text-xs text-gray-500">{awardLetter.name}</div>
                  )}
                </div>
                <div className="grid gap-1">
                  <span className="text-sm text-gray-700">Upload Acceptance Letter (PDF/Image)</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="rounded-md border border-gray-500 px-3 py-2"
                    onChange={(e) => setAcceptanceLetter(e.target.files?.[0] ?? null)}
                  />
                  {acceptanceLetter && (
                    <div className="text-xs text-gray-500">{acceptanceLetter.name}</div>
                  )}
                </div>
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    className="rounded-md px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => {
                      setIsOpen(false);
                      setSelectedSupervisor("");
                      setAwardLetter(null);
                      setAcceptanceLetter(null);
                      setSelectedCompanyId("");
                      setProjectTitle("");
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || selectedCompanyId.trim().length === 0}
                    className="rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {projectsError && (
        <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{projectsError}</div>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg ring-1 ring-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Project</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Company</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Supervisor</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {projectsLoading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">Loading projects…</td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">No projects yet</td>
              </tr>
            ) : (
              projects.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{p.projectTitle ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{p.company?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{p.ppSupervisor?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


