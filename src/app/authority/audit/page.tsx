'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield } from 'lucide-react';
import { gradeToColor, formatDateTime } from '@/lib/utils';

export default function AuditPage() {
  const [data, setData] = useState<any>(null);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [studentDetail, setStudentDetail] = useState<any>(null);

  useEffect(() => {
    fetch('/api/authority').then((r) => r.json()).then(setData);
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      fetch(`/api/authority?studentId=${selectedStudent}`).then((r) => r.json()).then(setStudentDetail);
    }
  }, [selectedStudent]);

  if (!data) return <div className="p-8"><div className="h-32 skeleton rounded-lg" /></div>;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Audit Log</h1>
        <p className="text-muted-foreground mt-2">Cryptographically chained activity records.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select student to view their audit log</CardTitle>
        </CardHeader>
        <CardContent>
          <select
            value={selectedStudent || ''}
            onChange={(e) => setSelectedStudent(e.target.value || null)}
            className="w-full md:w-80 px-3 py-2 rounded-md border border-input bg-background"
          >
            <option value="">— Select a student —</option>
            {data.students?.map((s: any) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </CardContent>
      </Card>

      {studentDetail && (
        <>
          <Card>
            <CardContent className="p-4">
              <div className={`flex items-center gap-3 ${
                studentDetail.chainValid ? 'text-emerald-700' : 'text-red-700'
              }`}>
                <Shield className="w-5 h-5" />
                <div>
                  <div className="font-semibold">
                    {studentDetail.chainValid ? 'Audit chain verified — no tampering detected' : 'CHAIN BROKEN — tampering detected'}
                  </div>
                  <div className="text-xs">
                    {studentDetail.activityLogs?.length} entries · SHA-256 chained
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Full Activity Log</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Timestamp</th>
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Action</th>
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Subject</th>
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Module</th>
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Methodology</th>
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Grade</th>
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentDetail.activityLogs?.map((log: any) => (
                      <tr key={log.id} className="border-b border-border/50">
                        <td className="py-2 px-2 font-mono text-xs">{formatDateTime(log.createdAt)}</td>
                        <td className="py-2 px-2">{log.action.replace(/_/g, ' ')}</td>
                        <td className="py-2 px-2">{log.subject || '—'}</td>
                        <td className="py-2 px-2">{log.module || '—'}</td>
                        <td className="py-2 px-2">
                          {log.methodology && <Badge variant="secondary" className="text-[10px]">{log.methodology}</Badge>}
                        </td>
                        <td className={`py-2 px-2 font-display font-bold ${log.grade ? gradeToColor(log.grade) : ''}`}>
                          {log.grade?.toFixed(1) || '—'}
                        </td>
                        <td className="py-2 px-2 font-mono text-[10px] text-muted-foreground" title={log.hash}>
                          {log.hash?.slice(0, 12)}…
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
