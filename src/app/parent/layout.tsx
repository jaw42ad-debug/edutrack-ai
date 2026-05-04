'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { Home, Users, BarChart3, MessageSquare } from 'lucide-react';

const navItems = [
  { href: '/parent', label: 'My Children', icon: Users },
];

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar items={navItems} portalLabel="Parent Console" />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
