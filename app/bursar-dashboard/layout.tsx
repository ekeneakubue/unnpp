import Link from 'next/link';
import LogoutButton from '../super-dashboard/LogoutButton';
import { getCurrentUser } from '@/lib/session';
import Image from 'next/image';

export default async function BursarDashboardLayout({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();

  return (
    <div className="min-h-screen grid [grid-template-columns:240px_1fr]">
      <aside className="p-4 border-r border-gray-200 flex flex-col justify-between">
        {/* User Profile Section */}
        {currentUser && (
          <div className="mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                {currentUser.imageUrl ? (
                  <Image
                    src={currentUser.imageUrl}
                    alt={currentUser.name || 'User'}
                    className="w-full h-full object-cover"
                    width={40}
                    height={40}
                  />
                ) : (
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {currentUser.name || 'Bursar'}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {currentUser.email}
                </p>
              </div>
            </div>
          </div>
        )}

        <nav className="grid gap-2">
          <Link href="/bursar-dashboard" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Overview</Link>
          <Link href="/bursar-dashboard/budget" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Budget Management</Link>
          <Link href="/bursar-dashboard/financial-reports" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Financial Reports</Link>
          <Link href="/bursar-dashboard/expenses" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Expenses</Link>
          <Link href="/bursar-dashboard/companies" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Companies</Link>
          <Link href="/bursar-dashboard/settings" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Settings</Link>
        </nav>
        <div className="pt-4 border-t border-gray-200">
          <LogoutButton />
        </div>
      </aside>
      <main className="p-4">{children}</main>
    </div>
  );
}
