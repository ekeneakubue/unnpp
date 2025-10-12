"use client";

import { useEffect, useState } from 'react';
import NextImage from 'next/image';

declare global {
  interface Window {
    __editingPpId?: string;
  }
}

export default function PPSupervisorsPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<Array<{
    id: string;
    email: string;
    name: string | null;
    isActive: boolean;
    imageUrl: string | null;
    createdAt: string;
  }>>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  function resetForm() {
    setFullName("");
    setEmail("");
    setPassword("");
    setImageFile(null);
    setImagePreviewUrl(null);
  }

  function closeModal() {
    setIsOpen(false);
    resetForm();
  }

  function Avatar({ user }: { user: { id: string; name: string | null; email: string; imageUrl?: string | null } }) {
    const [failed, setFailed] = useState(false);
    const src = user.imageUrl ?? `/api/user-image?key=${encodeURIComponent(`users/${user.id}.jpg`)}`;
    if (!failed) {
      return (
        <NextImage
          src={src}
          alt={user.name ?? user.email}
          className="h-8 w-8 rounded-full object-cover ring-1 ring-gray-200"
          width={32}
          height={32}
          onError={() => setFailed(true)}
        />
      );
    }
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-semibold text-gray-600">
        {(user.name ?? user.email).slice(0, 2).toUpperCase()}
      </div>
    );
  }

  async function fetchUsers() {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/pp-supervisors');
      if (!res.ok) {
        throw new Error('Failed to load Supervisors');
      }
      const data = await res.json();
      setUsers((data.supervisors ?? []).map((s: {
        id: string;
        email: string;
        name: string;
        isActive: boolean;
        imageUrl: string | null;
        createdAt: string;
      }) => ({
        id: s.id,
        email: s.email,
        name: s.name,
        isActive: s.isActive,
        imageUrl: s.imageUrl,
        createdAt: s.createdAt,
      })));
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Failed to load users';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fileToDataUrl(file: File): Promise<string> {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  async function resizeImageDataUrl(dataUrl: string, maxSize = 256, quality = 0.8): Promise<string> {
    return await new Promise((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        const scale = Math.min(1, maxSize / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context unavailable'));
        ctx.drawImage(img, 0, 0, width, height);
        const out = canvas.toDataURL('image/jpeg', quality);
        resolve(out);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = dataUrl;
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">PP Supervisors</h1>
          <p className="text-gray-600">Manage Physical Planning Supervisors.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800"
        >
          Add Supervisor
        </button>
      </div>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
          <div className="relative z-10 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Add Supervisor</h2>
              <button
                type="button"
                className="rounded-md px-2 py-1 text-gray-600 hover:bg-gray-100"
                onClick={closeModal}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="mt-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (isSaving) return;
                  setIsSaving(true);
                  setError(null);
                  try {
                    let imageUrl = imagePreviewUrl ?? null;
                    if (imageFile) {
                      const raw = await fileToDataUrl(imageFile);
                      imageUrl = await resizeImageDataUrl(raw);
                    }
                    const editingId = window.__editingPpId;
                    const isEditing = Boolean(editingId);
                    const payload = isEditing
                      ? { id: editingId, name: fullName, email, password, isActive: true, ...(imageUrl ? { imageUrl } : {}) }
                      : { name: fullName, email, password, isActive: true, imageUrl };
                    const res = await fetch('/api/pp-supervisors', {
                      method: isEditing ? 'PUT' : 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload),
                    });
                    if (!res.ok) {
                      const payload = await res.json().catch(() => ({}));
                      throw new Error(payload?.error ?? 'Failed to save');
                    }
                    closeModal();
                    window.__editingPpId = undefined;
                    await fetchUsers();
                  } catch (e: unknown) {
                    const errorMessage = e instanceof Error ? e.message : 'Failed to save';
                    setError(errorMessage);
                  } finally {
                    setIsSaving(false);
                  }
                }}
                className="grid gap-3"
              >
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Full Name</span>
                  <input
                    className="rounded-md border border-gray-300 px-3 py-2"
                    placeholder="Jane Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Email</span>
                  <input
                    type="email"
                    className="rounded-md border border-gray-300 px-3 py-2"
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-gray-700">Password</span>
                  <input
                    type="password"
                    className="rounded-md border border-gray-300 px-3 py-2"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                
                <div className="grid gap-2">
                  <span className="text-sm text-gray-700">Supervisor Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  />
                  {imagePreviewUrl && (
                    <NextImage
                      src={imagePreviewUrl}
                      alt="Preview"
                      className="mt-1 h-24 w-24 rounded-md object-cover ring-1 ring-gray-200"
                      width={96}
                      height={96}
                    />
                  )}
                </div>
                <div className="mt-2 flex justify-end gap-2">
                  <button type="button" className="rounded-md px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800">{isSaving ? 'Saving…' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      <div className="mt-6">
        {error && (
          <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}
        <div className="overflow-x-auto rounded-lg ring-1 ring-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Supervisor</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Created</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-sm text-gray-500">Loading…</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-sm text-gray-500">No supervisors yet</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar user={u} />
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{u.name ?? '—'}</div>
                          <div className="text-gray-500">{u.id.slice(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{u.email}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={u.isActive ? 'inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-green-700 ring-1 ring-green-200' : 'inline-flex items-center rounded-full bg-gray-50 px-2 py-0.5 text-gray-700 ring-1 ring-gray-200'}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right text-sm">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          className="rounded-md px-3 py-1.5 text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50"
                          onClick={() => {
                            setIsOpen(true);
                            setFullName(u.name ?? "");
                            setEmail(u.email);
                            setPassword("");
                            
                            setImageFile(null);
                            setImagePreviewUrl(u.imageUrl ?? null);
                            window.__editingPpId = u.id;
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="rounded-md px-3 py-1.5 text-red-600 ring-1 ring-red-200 hover:bg-red-50"
                          onClick={async () => {
                            if (!confirm('Delete this supervisor?')) return;
                            try {
                              const res = await fetch(`/api/pp-supervisors?id=${encodeURIComponent(u.id)}`, { method: 'DELETE' });
                              if (!res.ok) {
                                const payload = await res.json().catch(() => ({}));
                                throw new Error(payload?.error ?? 'Failed to delete');
                              }
                              await fetchUsers();
                            } catch (e: unknown) {
                              const errorMessage = e instanceof Error ? e.message : 'Failed to delete';
                              alert(errorMessage);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


