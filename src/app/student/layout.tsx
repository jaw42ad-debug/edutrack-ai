'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { Home, BookOpen, Calendar, MessageSquare, BarChart3, User } from 'lucide-react';

const navItems = [
  { href: '/student', label: 'Dashboard', icon: Home },
  { href: '/student/timetable', label: 'Timetable', icon: Calendar },
  { href: '/student/subjects', label: 'Subjects', icon: BookOpen },
  { href: '/student/chat', label: 'AI Tutor', icon: MessageSquare },
  { href: '/student/progress', label: 'Progress', icon: BarChart3 },
  { href: '/student/profile', label: 'Profile', icon: User },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar items={navItems} portalLabel="Student Portal" />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
