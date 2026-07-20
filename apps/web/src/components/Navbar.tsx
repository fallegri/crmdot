'use client';

import { useAuth } from '@/lib/auth-store';

export default function Navbar() {
  const { user } = useAuth();
  return (
    <header className="h-16 bg-white border-b flex items-center justify-end px-6 gap-4">
      <span className="text-sm text-gray-600">{user?.email}</span>
      <span className="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full uppercase">{user?.role}</span>
    </header>
  );
}
