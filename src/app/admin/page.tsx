'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Key, Users, Settings, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AdminOverview() {
  const [users, setUsers] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [openaiStatus, setOpenaiStatus] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/users').then((r) => r.json()).then(setUsers);
    fetch('/api/admin/settings').then((r) => r.json()).then(setSettings);
  }, []);

  async function testOpenAI() {
    setOpenaiStatus({ ok: false, message: 'Testing...' });
    const res = await fetch('/api/admin/test-openai', { method: 'POST' });
    const data = await res.json();
    setOpenaiStatus(data);
  }

  const openaiSetting = settings.find((s) => s.key === 'OPENAI_API_KEY');
  const usersByRole = users.reduce((acc: Record<string, number>, u: any) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Admin Panel</h1>
        <p className="text-muted-foreground mt-2">System configuration and oversight.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Total users</div>
            <div className="text-3xl font-display font-bold mt-2">{users.length}</div>
          </CardContent>
        </Card>
        {Object.entries(usersByRole).map(([role, count]) => (
          <Card key={role}>
            <CardContent className="p-6">
              <div className="text-sm text-muted-foreground capitalize">{role.toLowerCase()}s</div>
              <div className="text-3xl font-display font-bold mt-2">{count as number}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Key className="w-5 h-5" /> OpenAI Connection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {openaiSetting?.rawValueExists ? (
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm">API key configured: {openaiSetting.value}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-amber-700">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">No API key set. AI features will be unavailable.</span>
              </div>
            )}

            <div className="flex gap-2">
              <Link href="/admin/settings">
                <Button size="sm" variant="outline">Configure</Button>
              </Link>
              {openaiSetting?.rawValueExists && (
                <Button size="sm" onClick={testOpenAI}>Test connection</Button>
              )}
            </div>

            {openaiStatus && (
              <div className={`p-3 rounded-md text-sm ${
                openaiStatus.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {openaiStatus.message}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" /> Recent Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {users.slice(0, 5).map((u: any) => (
                <div key={u.id} className="flex items-center justify-between p-2 rounded border border-border">
                  <div>
                    <div className="font-medium text-sm">{u.name}</div>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">{u.role}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
