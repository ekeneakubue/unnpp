import Link from 'next/link';
import NavLink from '@/app/components/NavLink';
import LogoutButton from '../super-dashboard/LogoutButton';
import { getCurrentUser } from '@/lib/session';
import Image from 'next/image';

export default async function DirectorDashboardLayout({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();

  return (
    <div className="min-h-screen grid grid-cols-1 md:[grid-template-columns:240px_1fr]">
      <div className="p-2 md:hidden">
        <label htmlFor="director-sidebar-toggle" className="inline-flex items-center rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white">☰ Menu</label>
      </div>
      <input id="director-sidebar-toggle" type="checkbox" className="peer hidden md:hidden" />
      <aside className="p-4 border-b md:border-b-0 md:border-r border-gray-200 hidden peer-checked:block md:flex md:flex-col md:justify-between">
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
                  {currentUser.name || 'Director'}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {currentUser.email}
                </p>
              </div>
            </div>
          </div>
        )}

        <nav className="grid gap-2">
          <NavLink toggleId="director-sidebar-toggle" href="/director-dashboard" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Overview</NavLink>
          <NavLink toggleId="director-sidebar-toggle" href="/director-dashboard/team" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Team Management</NavLink>
          <NavLink toggleId="director-sidebar-toggle" href="/director-dashboard/projects" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Projects</NavLink>
          <NavLink toggleId="director-sidebar-toggle" href="/director-dashboard/companies" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Companies</NavLink>
          <NavLink toggleId="director-sidebar-toggle" href="/director-dashboard/reports" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Reports</NavLink>
          <NavLink toggleId="director-sidebar-toggle" href="/director-dashboard/settings" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Settings</NavLink>
        </nav>
        <div className="pt-4 border-t border-gray-200">
          <LogoutButton />
        </div>
      </aside>
      <main className="p-4">{children}</main>
    </div>
  );
}
