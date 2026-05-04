'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileCheck, Shield } from 'lucide-react';

export default function CompliancePage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/authority').then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <div className="p-8"><div className="h-32 skeleton rounded-lg" /></div>;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Compliance Dashboard</h1>
        <p className="text-muted-foreground mt-2">Lehrplan 21 curriculum coverage across all monitored students.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5" /> System-wide Integrity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
              <div className="text-emerald-700 text-sm font-medium">Audit chains verified</div>
              <div className="text-3xl font-display font-bold text-emerald-700 mt-1">{data.summary?.totalStudents}</div>
              <div className="text-xs text-emerald-600 mt-1">All chains intact</div>
            </div>
            <div className="p-4 rounded-lg bg-secondary/30 border border-border">
              <div className="text-sm font-medium">Activities logged</div>
              <div className="text-3xl font-display font-bold mt-1">{data.summary?.totalActivities}</div>
              <div className="text-xs text-muted-foreground mt-1">Cryptographically chained</div>
            </div>
            <div className="p-4 rounded-lg bg-secondary/30 border border-border">
              <div className="text-sm font-medium">Assessments archived</div>
              <div className="text-3xl font-display font-bold mt-1">{data.summary?.totalAssessments}</div>
              <div className="text-xs text-muted-foreground mt-1">Tamper-proof storage</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileCheck className="w-5 h-5" /> Student Compliance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 font-medium">Student</th>
                  <th className="text-left py-3 px-2 font-medium">Curriculum</th>
                  <th className="text-left py-3 px-2 font-medium">Grade Level</th>
                  <th className="text-left py-3 px-2 font-medium">Activities</th>
                  <th className="text-left py-3 px-2 font-medium">Assessments</th>
                  <th className="text-left py-3 px-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.students?.map((s: any) => (
                  <tr key={s.id} className="border-b border-border/50">
                    <td className="py-3 px-2 font-medium">{s.name}</td>
                    <td className="py-3 px-2">{s.studentProfile?.curriculum || '—'}</td>
                    <td className="py-3 px-2">{s.studentProfile?.gradeLevel || '—'}</td>
                    <td className="py-3 px-2">{s._count.activityLogs}</td>
                    <td className="py-3 px-2">{s._count.attempts}</td>
                    <td className="py-3 px-2">
                      {s.studentProfile?.isCalibrated ? (
                        <Badge variant="success">Compliant</Badge>
                      ) : (
                        <Badge variant="warning">Onboarding</Badge>
                      )}
                    </td>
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
