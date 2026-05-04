'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { Settings, Users, Key } from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Overview', icon: Settings },
  { href: '/admin/settings', label: 'API Keys', icon: Key },
  { href: '/admin/users', label: 'Users', icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar items={navItems} portalLabel="Admin Panel" />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
