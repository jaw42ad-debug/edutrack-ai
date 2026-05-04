'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProfileRadar } from '@/components/charts/profile-radar';
import { gradeToColor, formatDateTime, formatDuration } from '@/lib/utils';
import { ArrowLeft, Shield, ShieldAlert, FileCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const PIE_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

export default function AuthorityStudentView() {
  const params = useParams();
  const studentId = params?.id as string;
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (studentId) fetch(`/api/authority?studentId=${studentId}`).then((r) => r.json()).then(setData);
  }, [studentId]);

  if (!data) return <div className="p-8"><div className="h-96 skeleton rounded-lg" /></div>;
  if (data.error) return <div className="p-8 text-destructive">{data.error}</div>;

  const subjectChartData = Object.entries(data.subjectHours || {}).map(([name, hours]: any) => ({
    name,
    hours: Math.round(hours * 10) / 10,
  }));

  const methodologyData = Object.entries(data.methodologies || {}).map(([name, count]) => ({
    name,
    value: count,
  }));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <Link href="/authority" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-3 h-3" /> Back to students
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">{data.student.name}</h1>
          <p className="text-muted-foreground mt-1">{data.student.email}</p>
          <div className="flex gap-2 mt-2">
            <Badge variant="secondary">{data.student.profile?.curriculum}</Badge>
            <Badge variant="secondary">{data.student.profile?.gradeLevel}</Badge>
          </div>
        </div>
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
          data.chainValid ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {data.chainValid ? <Shield className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          <div>
            <div className="text-xs font-semibold">Audit Chain</div>
            <div className="text-xs">{data.chainValid ? 'Verified · No tampering' : 'BROKEN · Investigate'}</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Activities</div>
            <div className="text-2xl font-display font-bold">{data.activityLogs?.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Assessments</div>
            <div className="text-2xl font-display font-bold">{data.attempts?.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Competencies</div>
            <div className="text-2xl font-display font-bold">{data.completedCompetencies?.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Modules done</div>
            <div className="text-2xl font-display font-bold">
              {data.enrollments?.filter((e: any) => e.status === 'COMPLETED').length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Pedagogical Baseline</CardTitle></CardHeader>
          <CardContent>
            {data.student.profile && <ProfileRadar profile={data.student.profile} height={260} />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Hours per Subject</CardTitle></CardHeader>
          <CardContent>
            {subjectChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={subjectChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="hours" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-60 flex items-center justify-center text-sm text-muted-foreground">No data</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Teaching Methodologies Used</CardTitle></CardHeader>
          <CardContent>
            {methodologyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={methodologyData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                    {methodologyData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-60 flex items-center justify-center text-sm text-muted-foreground">No data</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Competency Mapping</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-72 overflow-y-auto">
              {data.completedCompetencies?.length > 0 ? (
                data.enrollments?.flatMap((e: any) =>
                  e.module.competencyMaps?.map((c: any) => (
                    <div key={`${e.id}-${c.competency.id}`} className="flex items-center gap-2 text-sm py-1.5 border-b border-border">
                      <FileCheck className="w-3 h-3 text-emerald-600" />
                      <Badge variant="outline" className="font-mono text-[10px]">{c.competency.code}</Badge>
                      <span className="flex-1 truncate">{c.competency.title}</span>
                    </div>
                  ))
                )
              ) : (
                <div className="text-sm text-muted-foreground text-center py-8">No competencies completed yet</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Activity Log (Immutable)</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="py-2 px-2 font-medium text-muted-foreground">Time</th>
                  <th className="py-2 px-2 font-medium text-muted-foreground">Subject</th>
                  <th className="py-2 px-2 font-medium text-muted-foreground">Module</th>
                  <th className="py-2 px-2 font-medium text-muted-foreground">Action</th>
                  <th className="py-2 px-2 font-medium text-muted-foreground">Methodology</th>
                  <th className="py-2 px-2 font-medium text-muted-foreground">Grade</th>
                  <th className="py-2 px-2 font-medium text-muted-foreground">Hash</th>
                </tr>
              </thead>
              <tbody>
                {data.activityLogs?.slice(0, 30).map((log: any) => (
                  <tr key={log.id} className="border-b border-border/50">
                    <td className="py-2 px-2 font-mono text-xs">{formatDateTime(log.createdAt)}</td>
                    <td className="py-2 px-2">{log.subject || '—'}</td>
                    <td className="py-2 px-2">{log.module || '—'}</td>
                    <td className="py-2 px-2">{log.action.replace(/_/g, ' ')}</td>
                    <td className="py-2 px-2">{log.methodology || '—'}</td>
                    <td className={`py-2 px-2 font-display font-bold ${log.grade ? gradeToColor(log.grade) : ''}`}>
                      {log.grade?.toFixed(1) || '—'}
                    </td>
                    <td className="py-2 px-2 font-mono text-[10px] text-muted-foreground">
                      {log.hash?.slice(0, 8)}…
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
