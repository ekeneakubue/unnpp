"use client";

import { useEffect, useState } from 'react';

interface CompanyItem {
	id: string;
	name: string;
	email: string | null;
	phone: string | null;
	createdAt: string;
}

export default function SuperDashboardCompaniesPage() {
	const [isOpen, setIsOpen] = useState(false);
	// removed unused selectedSupervisor
	const [companyName, setCompanyName] = useState<string>('');
	const [companyEmail, setCompanyEmail] = useState<string>('');
	const [companyPhone, setCompanyPhone] = useState<string>('');
	const [saving, setSaving] = useState<boolean>(false);
	const [companies, setCompanies] = useState<CompanyItem[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [isViewOpen, setIsViewOpen] = useState(false);
	const [viewCompany, setViewCompany] = useState<CompanyItem | null>(null);
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [editSaving, setEditSaving] = useState(false);
	const [editCompanyId, setEditCompanyId] = useState('');
	const [editName, setEditName] = useState('');
	const [editEmail, setEditEmail] = useState('');
	const [editPhone, setEditPhone] = useState('');

	async function fetchCompanies() {
		try {
			setIsLoading(true);
			setError(null);
			const res = await fetch('/api/companies', { headers: { Accept: 'application/json' } });
			if (!res.ok) {
				const errText = await res.text().catch(() => '');
				console.error('Failed to fetch companies', res.status, errText);
				setCompanies([]);
				setError('Unable to load companies. Please try again.');
				return;
			}
			const data = await res.json().catch(() => null) as { ok?: boolean; companies?: CompanyItem[] } | null;
			if (data?.ok && Array.isArray(data.companies)) {
				setCompanies(data.companies);
			} else {
				setCompanies([]);
				setError('Invalid companies response.');
			}
		} catch (e) {
			console.error('Failed to fetch companies', e);
			setCompanies([]);
			setError('Failed to fetch companies.');
		} finally {
			setIsLoading(false);
		}
	}

	useEffect(() => {
		fetchCompanies();
	}, []);

	async function handleDeleteCompany(id: string) {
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
	}

	function openViewModal(c: CompanyItem) {
		setViewCompany(c);
		setIsViewOpen(true);
	}

	function openEditModal(c: CompanyItem) {
		setIsEditOpen(true);
		setEditCompanyId(c.id);
		setEditName(c.name);
		setEditEmail(c.email ?? '');
		setEditPhone(c.phone ?? '');
	}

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
						setCompanyName('');
						setCompanyEmail('');
						setCompanyPhone('');
					}}
					className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800"
				>
					Add Company
				</button>
			</div>

			{isOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center">
					<div className="absolute inset-0 bg-black/50" onClick={() => {
						setIsOpen(false);
						setCompanyName('');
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
										setCompanyName('');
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
												email: companyEmail || undefined,
												phone: companyPhone || undefined,
											}),
										});
										if (!res.ok) {
											const errText = await res.text().catch(() => '');
											console.error('Failed to create company', res.status, errText);
											return;
										}
										await fetchCompanies();
										setIsOpen(false);
										setCompanyName('');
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
								<div className="mt-2 flex justify-end gap-2">
									<button 
										type="button" 
										className="rounded-md px-4 py-2 text-gray-700 hover:bg-gray-100" 
										onClick={() => {
											setIsOpen(false);
											setCompanyName('');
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

			<div className="mt-4">
				{error && (
					<div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
				)}
				<div className="overflow-x-auto rounded-lg ring-1 ring-gray-200">
					<table className="min-w-full divide-y divide-gray-200">
						<thead className="bg-gray-50">
							<tr>
								<th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Company</th>
								<th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Email</th>
								<th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Phone</th>
								<th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Created</th>
								<th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-200 bg-white">
							{isLoading ? (
								<tr>
									<td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">Loading companies…</td>
								</tr>
							) : companies.length === 0 ? (
								<tr>
									<td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">No companies found</td>
								</tr>
							) : (
								companies.map((c) => (
									<tr key={c.id} className="hover:bg-gray-50">
										<td className="px-4 py-3 text-sm font-medium text-gray-900">{c.name}</td>
										<td className="px-4 py-3 text-sm text-gray-700">{c.email ?? '—'}</td>
										<td className="px-4 py-3 text-sm text-gray-700">{c.phone ?? '—'}</td>
										<td className="px-4 py-3 text-sm text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
										<td className="px-4 py-3 text-right text-sm">
											<div className="inline-flex gap-2">
												<button type="button" className="rounded border px-2 py-1 text-gray-700 hover:bg-gray-100" onClick={() => openViewModal(c)}>View</button>
												<button type="button" className="rounded border px-2 py-1 text-gray-700 hover:bg-gray-100" onClick={() => openEditModal(c)}>Edit</button>
												<button type="button" className="rounded border px-2 py-1 text-red-700 hover:bg-red-50" onClick={() => handleDeleteCompany(c.id)}>Delete</button>
											</div>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</div>

			{isViewOpen && viewCompany && (
				<div className="fixed inset-0 z-50 flex items-center justify-center">
					<div className="absolute inset-0 bg-black/50" onClick={() => { setIsViewOpen(false); setViewCompany(null); }} />
					<div className="relative z-10 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
						<div className="mb-2 text-lg font-semibold">Company Details</div>
						<div className="grid gap-2 text-sm text-gray-800">
							<div><span className="text-gray-600">Name:</span> {viewCompany.name}</div>
							<div><span className="text-gray-600">Email:</span> {viewCompany.email ?? '—'}</div>
							<div><span className="text-gray-600">Phone:</span> {viewCompany.phone ?? '—'}</div>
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
												email: editEmail || undefined,
												phone: editPhone || undefined,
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
									<span className="text-sm text-gray-700">Email</span>
									<input type="email" className="rounded-md border border-gray-300 px-3 py-2" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
								</label>
								<label className="grid gap-1">
									<span className="text-sm text-gray-700">Phone</span>
									<input type="tel" className="rounded-md border border-gray-300 px-3 py-2" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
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
		</div>
	);
}


