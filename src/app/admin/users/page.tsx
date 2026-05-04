'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/utils';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetch('/api/admin/users').then((r) => r.json()).then(setUsers);
  }, []);

  const filtered = filter === 'ALL' ? users : users.filter((u: any) => u.role === filter);
  const roles = ['ALL', 'STUDENT', 'PARENT', 'AUTHORITY', 'ADMIN'];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Users</h1>
        <p className="text-muted-foreground mt-2">All accounts in the system.</p>
      </div>

      <div className="flex gap-2">
        {roles.map((r) => (
          <button
            key={r}
            onClick={() => setFilter(r)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filter === r ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground hover:bg-secondary/70'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left py-3 px-4 font-medium">Name</th>
                  <th className="text-left py-3 px-4 font-medium">Email</th>
                  <th className="text-left py-3 px-4 font-medium">Role</th>
                  <th className="text-left py-3 px-4 font-medium">Activities</th>
                  <th className="text-left py-3 px-4 font-medium">Assessments</th>
                  <th className="text-left py-3 px-4 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u: any) => (
                  <tr key={u.id} className="border-b border-border hover:bg-secondary/20">
                    <td className="py-3 px-4 font-medium">{u.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{u.email}</td>
                    <td className="py-3 px-4"><Badge variant="secondary">{u.role}</Badge></td>
                    <td className="py-3 px-4">{u._count?.activityLogs || 0}</td>
                    <td className="py-3 px-4">{u._count?.attempts || 0}</td>
                    <td className="py-3 px-4 text-xs text-muted-foreground">{formatDateTime(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
