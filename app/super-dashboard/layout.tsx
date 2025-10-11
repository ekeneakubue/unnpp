import Link from 'next/link';
import LogoutButton from './LogoutButton';

export default function SuperDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid [grid-template-columns:240px_1fr]">
      <aside className="p-4 border-r border-gray-200 flex flex-col justify-between">
        <nav className="grid gap-2">
          <Link href="/super-dashboard" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Overview</Link>
          <Link href="/super-dashboard/users" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Users</Link>
          <Link href="/super-dashboard/companies" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Companies</Link>
          <Link href="/super-dashboard/pp-supervisors" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">PP Supervisors</Link>
          <Link href="/super-dashboard/settings" className="block px-3 py-2 rounded-md text-gray-900 hover:bg-gray-100">Settings</Link>
        </nav>
        <div className="pt-4 border-t border-gray-200">
          <LogoutButton />
        </div>
      </aside>
      <main className="p-4">{children}</main>
    </div>
  );
}


