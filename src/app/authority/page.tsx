'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, ChevronRight, Activity, FileCheck } from 'lucide-react';

export default function AuthorityHome() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/authority').then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <div className="p-8"><div className="h-32 skeleton rounded-lg" /></div>;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Behörden Portal</h1>
        <p className="text-muted-foreground mt-2">Compliance monitoring · Kanton Bern</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> Students enrolled</div>
            <div className="text-4xl font-display font-bold mt-2">{data.summary?.totalStudents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground flex items-center gap-1"><Activity className="w-3 h-3" /> Total activities logged</div>
            <div className="text-4xl font-display font-bold mt-2">{data.summary?.totalActivities}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground flex items-center gap-1"><FileCheck className="w-3 h-3" /> Assessments graded</div>
            <div className="text-4xl font-display font-bold mt-2">{data.summary?.totalAssessments}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Students under monitoring</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {data.students?.map((s: any) => (
              <Link
                key={s.id}
                href={`/authority/student/${s.id}`}
                className="group flex items-center gap-4 p-3 rounded-md border border-border hover:border-accent/40 transition-all"
              >
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent font-semibold">
                  {s.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{s.email} · {s.studentProfile?.curriculum} · {s.studentProfile?.gradeLevel}</div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">{s._count.attempts} assessments</Badge>
                  <Badge variant="outline">{s._count.activityLogs} activities</Badge>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
