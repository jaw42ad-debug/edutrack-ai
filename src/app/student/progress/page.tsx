'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { gradeToColor, formatDateTime } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function ProgressPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/authority?studentId=self')
      .then((r) => r.json())
      .catch(() => null);
    // Fall back to per-student data via parent endpoint pattern
    Promise.all([
      fetch('/api/student/profile').then((r) => r.json()),
    ]).then(([profile]) => setData({ profile }));
    // We'll fetch attempts separately via a custom-shaped endpoint:
    fetch('/api/student/timetable').then(r => r.json()); // warmup
  }, []);

  // Use a separate endpoint we'll create inline via fetch:
  const [progressData, setProgressData] = useState<any>(null);
  useEffect(() => {
    fetch('/api/student/progress').then((r) => r.ok ? r.json() : null).then(setProgressData);
  }, []);

  if (!progressData) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <h1 className="font-display text-4xl font-bold tracking-tight mb-2">Progress</h1>
        <div className="grid grid-cols-3 gap-4">
          <div className="h-32 skeleton rounded-lg" />
          <div className="h-32 skeleton rounded-lg" />
          <div className="h-32 skeleton rounded-lg" />
        </div>
      </div>
    );
  }

  const subjectChartData = Object.entries(progressData.subjectHours || {}).map(([name, hours]: any) => ({
    name,
    hours: Math.round(hours * 10) / 10,
  }));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Progress</h1>
        <p className="text-muted-foreground mt-2">Your learning journey, mapped and measured.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Average Grade</div>
            <div className={`text-4xl font-display font-bold mt-2 ${gradeToColor(progressData.averageGrade || 4)}`}>
              {progressData.averageGrade ? progressData.averageGrade.toFixed(1) : '—'}
            </div>
            <div className="text-xs text-muted-foreground mt-1">on Swiss 1.0–6.0 scale</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Assessments completed</div>
            <div className="text-4xl font-display font-bold mt-2">{progressData.attemptsCount || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Competencies mastered</div>
            <div className="text-4xl font-display font-bold mt-2">{progressData.competenciesCompleted || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Hours per Subject</CardTitle></CardHeader>
        <CardContent>
          {subjectChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
                />
                <Bar dataKey="hours" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground text-sm">No activity recorded yet.</div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent Assessments</CardTitle></CardHeader>
        <CardContent>
          {progressData.recentAttempts?.length > 0 ? (
            <div className="space-y-2">
              {progressData.recentAttempts.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-md border border-border">
                  <div>
                    <div className="font-medium text-sm">{a.assessment?.module?.title || a.assessment?.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {a.assessment?.module?.subject?.name} · {formatDateTime(a.submittedAt)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-display font-bold ${gradeToColor(a.score || 0)}`}>
                      {a.score?.toFixed(1) || '—'}
                    </div>
                    {a.aiMethodology && (
                      <Badge variant="secondary" className="text-[10px] mt-1">{a.aiMethodology}</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No assessments completed yet.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
