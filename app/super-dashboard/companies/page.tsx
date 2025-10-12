"use client";

import { useState, useEffect } from 'react';

interface Supervisor {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

interface CompanyItem {
  id: string;
  name: string;
  projectTitle: string | null;
  email: string | null;
  phone: string | null;
  ppSupervisorName: string | null;
  awardLetterUrl: string | null;
  acceptanceLetterUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function SuperDashboardCompaniesPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [awardLetter, setAwardLetter] = useState<File | null>(null);
  const [acceptanceLetter, setAcceptanceLetter] = useState<File | null>(null);
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [selectedSupervisor, setSelectedSupervisor] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState<string>('');
  const [companyEmail, setCompanyEmail] = useState<string>('');
  const [companyPhone, setCompanyPhone] = useState<string>('');
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState<boolean>(false);
  const [companiesError, setCompaniesError] = useState<string | null>(null);
  const [supervisorsError, setSupervisorsError] = useState<string | null>(null);
  const [isViewOpen, setIsViewOpen] = useState<boolean>(false);
  const [viewCompany, setViewCompany] = useState<CompanyItem | null>(null);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [editSaving, setEditSaving] = useState<boolean>(false);
  const [editCompanyId, setEditCompanyId] = useState<string>('');
  const [editName, setEditName] = useState<string>('');
  const [editProjectTitle, setEditProjectTitle] = useState<string>('');
  const [editEmail, setEditEmail] = useState<string>('');
  const [editPhone, setEditPhone] = useState<string>('');
  const [editSupervisorId, setEditSupervisorId] = useState<string>('');

  useEffect(() => {
    fetchSupervisors();
    void fetchCompanies();
  }, []);

  const withTimeout = (ms: number) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ms);
    return { controller, cleanup: () => clearTimeout(timeout) };
  };

  const fetchSupervisors = async () => {
    setLoading(true);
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
      let data: { ok: boolean; supervisors?: Supervisor[] } | null = null;
      try {
        data = await response.json();
      } catch {
        console.error('Failed to parse supervisors response JSON');
        setSupervisorsError('Invalid supervisors response.');
        return;
      }
      if (data?.ok && Array.isArray(data.supervisors)) {
        const activeSupervisors = data.supervisors.filter((s: Supervisor) => s.isActive);
        setSupervisors(activeSupervisors);
      } else {
        setSupervisorsError('Supervisors response malformed.');
      }
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') {
        setSupervisorsError('Supervisors request timed out.');
      } else {
        console.error('Failed to fetch supervisors:', error);
        setSupervisorsError('Failed to fetch supervisors.');
      }
    } finally {
      cleanup();
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    setCompaniesLoading(true);
    setCompaniesError(null);
    const { controller, cleanup } = withTimeout(10000);
    try {
      const res = await fetch('/api/companies', { signal: controller.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error('Failed to fetch companies', res.status, errText);
        setCompaniesError('Unable to load companies. Please try again.');
        setCompanies([]);
        return;
      }
      let data: { ok: boolean; companies?: CompanyItem[] } | null = null;
      try {
        data = await res.json();
      } catch {
        console.error('Failed to parse companies JSON');
        setCompaniesError('Invalid companies response.');
        setCompanies([]);
        return;
      }
      if (data?.ok && Array.isArray(data.companies)) {
        setCompanies(data.companies as CompanyItem[]);
      } else {
        setCompaniesError('Companies response malformed.');
        setCompanies([]);
      }
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') {
        setCompaniesError('Companies request timed out.');
      } else {
        console.error('Failed to fetch companies', e);
        setCompaniesError('Failed to fetch companies.');
      }
      setCompanies([]);
    } finally {
      cleanup();
      setCompaniesLoading(false);
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (!confirm('Delete this company?')) return;
    try {
      const res = await fetch(`/api/companies?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error('Failed to delete company', res.status, errText);
        return;
      }
      await fetchCompanies();
    } catch (e) {
      console.error('Delete company error', e);
    }
  };

  const openViewModal = (c: CompanyItem) => {
    setViewCompany(c);
    setIsViewOpen(true);
  };

  const openEditModal = (c: CompanyItem) => {
    setIsEditOpen(true);
    setEditCompanyId(c.id);
    setEditName(c.name);
    setEditProjectTitle(c.projectTitle ?? '');
    setEditEmail(c.email ?? '');
    setEditPhone(c.phone ?? '');
    const match = supervisors.find((s) => s.name === c.ppSupervisorName);
    setEditSupervisorId(match?.id ?? '');
  };
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Companies</h1>
          <p className="text-gray-600">Company management for Super Dashboard.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setSelectedSupervisor('');
            setAwardLetter(null);
            setAcceptanceLetter(null);
            setCompanyName('');
            setProjectTitle('');
            setCompanyEmail('');
            setCompanyPhone('');
          }}
          className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800"
        >
          Add Company
        </button>
      </div>

      {(supervisorsError || companiesError) && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between">
          <div>
            {supervisorsError && <div>{supervisorsError}</div>}
            {companiesError && <div>{companiesError}</div>}
          </div>
          <div className="flex gap-2">
            {supervisorsError && (
              <button className="rounded px-2 py-1 text-red-700 ring-1 ring-red-200 hover:bg-red-100" onClick={fetchSupervisors}>Retry Supervisors</button>
            )}
            {companiesError && (
              <button className="rounded px-2 py-1 text-red-700 ring-1 ring-red-200 hover:bg-red-100" onClick={fetchCompanies}>Retry Companies</button>
            )}
          </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => {
            setIsOpen(false);
            setSelectedSupervisor('');
            setAwardLetter(null);
            setAcceptanceLetter(null);
            setCompanyName('');
            setProjectTitle('');
            setCompanyEmail('');
            setCompanyPhone('');
          }} />
          <div className="relative z-10 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Add Company</h2>
              <button
                type="button"
                className="rounded-md px-2 py-1 text-gray-600 hover:bg-gray-100"
                onClick={() => {
                  setIsOpen(false);
                  setSelectedSupervisor('');
                  setAwardLetter(null);
                  setAcceptanceLetter(null);
                  setCompanyName('');
                  setProjectTitle('');
                  setCompanyEmail('');
                  setCompanyPhone('');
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
                    const res = await fetch('/api/companies', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        name: companyName,
                        projectTitle: projectTitle || undefined,
                        email: companyEmail || undefined,
                        phone: companyPhone || undefined,
                        ppSupervisorId: selectedSupervisor || undefined,
                        ppSupervisorName: (selectedSupervisor ? (supervisors.find(s => s.id === selectedSupervisor)?.name ?? undefined) : undefined),
                        awardLetterUrl: null,
                        acceptanceLetterUrl: null,
                      }),
                    });
                    if (!res.ok) {
                      const errText = await res.text().catch(() => '');
                      console.error('Failed to create company', res.status, errText);
                      return;
                    }
                    await fetchCompanies();
                  setIsOpen(false);
                    setSelectedSupervisor('');
                    setAwardLetter(null);
                    setAcceptanceLetter(null);
                    setCompanyName('');
                    setProjectTitle('');
                    setCompanyEmail('');
                    setCompanyPhone('');
                  } catch (err) {
                    console.error('Error creating company:', err);
                  } finally {
                    setSaving(false);
                  }
                }}
                className="grid gap-3"
              >
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Company Name</span>
                  <input
                    className="rounded-md border border-gray-300 px-3 py-2"
                    placeholder="Acme Inc."
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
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
                  <span className="text-sm text-gray-700">Company Email</span>
                  <input
                    type="email"
                    className="rounded-md border border-gray-300 px-3 py-2"
                    placeholder="name@company.com"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Phone</span>
                  <input
                    type="tel"
                    className="rounded-md border border-gray-300 px-3 py-2"
                    placeholder="+1 555 123 4567"
                    value={companyPhone}
                    onChange={(e) => setCompanyPhone(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Physical Planning Supervisor</span>
                  <select 
                    className="rounded-md border border-gray-300 px-3 py-2 bg-white"
                    value={selectedSupervisor}
                    onChange={(e) => setSelectedSupervisor(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Select a supervisor</option>
                    {supervisors.map((supervisor) => (
                      <option key={supervisor.id} value={supervisor.id}>
                        {supervisor.name}
                      </option>
                    ))}
                  </select>
                  {loading && <span className="text-xs text-gray-500">Loading supervisors...</span>}
                  {!loading && supervisors.length === 0 && (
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
                      setSelectedSupervisor('');
                      setAwardLetter(null);
                      setAcceptanceLetter(null);
                      setCompanyName('');
                      setProjectTitle('');
                      setCompanyEmail('');
                      setCompanyPhone('');
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || companyName.trim().length === 0}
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
      {isViewOpen && viewCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => { setIsViewOpen(false); setViewCompany(null); }} />
          <div className="relative z-10 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
            <div className="mb-2 text-lg font-semibold">Company Details</div>
            <div className="grid gap-2 text-sm text-gray-800">
              <div><span className="text-gray-600">Name:</span> {viewCompany.name}</div>
              <div><span className="text-gray-600">Project Title:</span> {viewCompany.projectTitle ?? '—'}</div>
              <div><span className="text-gray-600">Email:</span> {viewCompany.email ?? '—'}</div>
              <div><span className="text-gray-600">Phone:</span> {viewCompany.phone ?? '—'}</div>
              <div><span className="text-gray-600">Supervisor:</span> {viewCompany.ppSupervisorName ?? '—'}</div>
              <div><span className="text-gray-600">Created:</span> {new Date(viewCompany.createdAt).toLocaleString()}</div>
            </div>
            <div className="mt-4 flex justify-end">
              <button type="button" className="rounded-md px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => { setIsViewOpen(false); setViewCompany(null); }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsEditOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Edit Company</h2>
              <button type="button" className="rounded-md px-2 py-1 text-gray-600 hover:bg-gray-100" onClick={() => setIsEditOpen(false)}>✕</button>
            </div>
            <div className="mt-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    setEditSaving(true);
                    const res = await fetch('/api/companies', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        id: editCompanyId,
                        name: editName,
                        projectTitle: editProjectTitle || undefined,
                        email: editEmail || undefined,
                        phone: editPhone || undefined,
                        ppSupervisorId: editSupervisorId || undefined,
                      }),
                    });
                    if (!res.ok) {
                      const errText = await res.text().catch(() => '');
                      console.error('Failed to update company', res.status, errText);
                      return;
                    }
                    await fetchCompanies();
                    setIsEditOpen(false);
                  } catch (err) {
                    console.error('Error updating company:', err);
                  } finally {
                    setEditSaving(false);
                  }
                }}
                className="grid gap-3"
              >
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Company Name</span>
                  <input className="rounded-md border border-gray-300 px-3 py-2" value={editName} onChange={(e) => setEditName(e.target.value)} />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Project Title</span>
                  <input className="rounded-md border border-gray-300 px-3 py-2" value={editProjectTitle} onChange={(e) => setEditProjectTitle(e.target.value)} />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Email</span>
                  <input type="email" className="rounded-md border border-gray-300 px-3 py-2" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Phone</span>
                  <input type="tel" className="rounded-md border border-gray-300 px-3 py-2" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Physical Planning Supervisor</span>
                  <select className="rounded-md border border-gray-300 px-3 py-2 bg-white" value={editSupervisorId} onChange={(e) => setEditSupervisorId(e.target.value)}>
                    <option value="">Select a supervisor</option>
                    {supervisors.map((supervisor) => (
                      <option key={supervisor.id} value={supervisor.id}>{supervisor.name}</option>
                    ))}
                  </select>
                </label>
                <div className="mt-2 flex justify-end gap-2">
                  <button type="button" className="rounded-md px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setIsEditOpen(false)}>Cancel</button>
                  <button type="submit" disabled={editSaving || editName.trim().length === 0} className="rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed">{editSaving ? 'Saving...' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      <div className="mt-4">
        {companiesLoading ? (
          <div className="text-sm text-gray-600">Loading companies...</div>
        ) : companies.length === 0 ? (
          <div className="text-sm text-gray-600">No companies found.</div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-gray-200">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Company</th>
                  <th className="px-3 py-2 text-left font-medium">Project Title</th>
                  <th className="px-3 py-2 text-left font-medium">Email</th>
                  <th className="px-3 py-2 text-left font-medium">Phone</th>
                  <th className="px-3 py-2 text-left font-medium">Supervisor</th>
                  <th className="px-3 py-2 text-left font-medium">Created</th>
                  <th className="px-3 py-2 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {companies.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-900">{c.name}</td>
                    <td className="px-3 py-2 text-gray-800">{c.projectTitle ?? '—'}</td>
                    <td className="px-3 py-2 text-gray-800">{c.email ?? '—'}</td>
                    <td className="px-3 py-2 text-gray-800">{c.phone ?? '—'}</td>
                    <td className="px-3 py-2 text-gray-800">{c.ppSupervisorName ?? '—'}</td>
                    <td className="px-3 py-2 text-gray-600">{new Date(c.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="rounded border px-2 py-1 text-gray-700 hover:bg-gray-100" onClick={() => openViewModal(c)}>View</button>
                        <button type="button" className="rounded border px-2 py-1 text-gray-700 hover:bg-gray-100" onClick={() => openEditModal(c)}>Edit</button>
                        <button type="button" className="rounded border px-2 py-1 text-red-700 hover:bg-red-50" onClick={() => handleDeleteCompany(c.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}


