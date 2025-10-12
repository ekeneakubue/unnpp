'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'Login failed');
      }
      const data = await res.json();
      const target = data?.redirectTo || '/';
      router.push(target);
      router.refresh();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 border border-gray-300 rounded-lg p-8 bg-white">
        <div className='my-4'>
          <div className="flex justify-center"><Image className="w-16 rounded" src="/images/unn-logo.png" alt="UNN Logo" width={64} height={64} priority /></div>
          <h1 className="text-xl font-semibold text-center">Physical Planning Portal</h1>
          <p className="text-gray-600 text-sm text-center">Enter your email and password to continue</p>
        </div>
        <div className="space-y-1 mt-8">
          <label htmlFor="email" className="text-sm text-gray-700">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
            placeholder="you@example.com"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="text-sm text-gray-700">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pr-10 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-gray-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M3.53 2.47a.75.75 0 0 0-1.06 1.06l2.32 2.32C3.6 7.1 2.49 8.62 1.77 10.2a2.49 2.49 0 0 0 0 2.1C3.53 16.68 7.45 20.25 12 20.25c1.95 0 3.8-.52 5.43-1.43l3.04 3.04a.75.75 0 0 0 1.06-1.06l-19-19Zm6.2 7.26 1.55 1.55a2.25 2.25 0 0 0 2.62 2.62l1.55 1.55a5.25 5.25 0 0 1-5.72-5.72ZM12 6.75c.87 0 1.68.22 2.4.6l4.62 4.62c-.78 1.68-2.12 3.27-3.83 4.2l-1.62-1.62a3.75 3.75 0 0 0-4.15-4.15L9.8 7.17c.66-.27 1.37-.42 2.2-.42Z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M12 4.5c-4.55 0-8.47 3.57-10.23 7.95a2.49 2.49 0 0 0 0 2.1C3.53 18.68 7.45 22.25 12 22.25s8.47-3.57 10.23-7.95a2.49 2.49 0 0 0 0-2.1C20.47 8.07 16.55 4.5 12 4.5Zm0 12.75a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-7.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
                </svg>
              )}
            </button>
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className='flex justify-center'>
          <button
            type="submit"
            disabled={isLoading}
            className="w-[50%] mt-4 mx-[auto] px-3 py-2 rounded-md bg-green-800 text-gray-100 disabled:cursor-not-allowed hover:bg-green-600"
          >
            {isLoading ? 'Signing in...' : 'Login'}
          </button>
        </div>
      </form>
    </div>
  );
}


