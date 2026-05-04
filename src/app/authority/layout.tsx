'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { Home, Users, FileCheck, Shield } from 'lucide-react';

const navItems = [
  { href: '/authority', label: 'Students', icon: Users },
  { href: '/authority/compliance', label: 'Compliance', icon: FileCheck },
  { href: '/authority/audit', label: 'Audit Log', icon: Shield },
];

export default function AuthorityLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar items={navItems} portalLabel="Behörden Portal" />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
