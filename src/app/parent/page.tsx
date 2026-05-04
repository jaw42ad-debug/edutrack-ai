'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ProfileRadar } from '@/components/charts/profile-radar';
import { gradeToColor, formatDateTime } from '@/lib/utils';
import { TrendingUp, BookOpen, Brain, Users } from 'lucide-react';

export default function ParentDashboard() {
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/parent')
      .then((r) => r.json())
      .then((data) => {
        setChildren(Array.isArray(data) ? data : []);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8"><div className="h-32 skeleton rounded-lg" /></div>;

  if (children.length === 0) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <h1 className="font-display text-4xl font-bold tracking-tight">My Children</h1>
        <Card className="mt-8">
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No children linked to your account yet.</p>
            <p className="text-xs text-muted-foreground mt-2">Contact admin to link your child's account.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">My Children</h1>
        <p className="text-muted-foreground mt-2">Track progress and stay informed.</p>
      </div>

      {children.map((child: any) => (
        <Card key={child.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{child.name}</CardTitle>
                <div className="text-sm text-muted-foreground mt-1">{child.email}</div>
              </div>
              {child.profile?.isCalibrated && (
                <Badge variant="success">Calibrated</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                <div className="text-xs text-muted-foreground flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Average Grade</div>
                <div className={`text-3xl font-display font-bold mt-1 ${gradeToColor(child.averageGrade || 0)}`}>
                  {child.averageGrade?.toFixed(1) || '—'}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                <div className="text-xs text-muted-foreground flex items-center gap-1"><BookOpen className="w-3 h-3" /> Assessments</div>
                <div className="text-3xl font-display font-bold mt-1">{child.assessmentsCompleted}</div>
              </div>
              <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                <div className="text-xs text-muted-foreground flex items-center gap-1"><Brain className="w-3 h-3" /> Profile</div>
                <div className="text-sm font-medium mt-1">{child.profile?.feedbackStyle || 'Not calibrated'}</div>
                <div className="text-xs text-muted-foreground">{child.profile?.preferredSession?.replace('_', ' ')}</div>
              </div>
            </div>

            {child.profile && (
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Pedagogical Baseline</h4>
                  <ProfileRadar profile={child.profile} height={240} />
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Recent Assessments</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {child.recentAttempts?.slice(0, 5).map((a: any) => (
                      <div key={a.id} className="flex justify-between items-center p-2 rounded border border-border text-sm">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{a.assessment?.module?.title}</div>
                          <div className="text-xs text-muted-foreground">{formatDateTime(a.submittedAt)}</div>
                        </div>
                        <div className={`font-display font-bold ${gradeToColor(a.score || 0)}`}>
                          {a.score?.toFixed(1) || '—'}
                        </div>
                      </div>
                    ))}
                    {(!child.recentAttempts || child.recentAttempts.length === 0) && (
                      <div className="text-sm text-muted-foreground text-center py-4">No assessments yet</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {child.recentActivity?.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Recent Activity</h4>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {child.recentActivity.slice(0, 8).map((log: any) => (
                    <div key={log.id} className="flex justify-between items-center text-xs p-2 rounded bg-secondary/20">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-muted-foreground">{formatDateTime(log.createdAt)}</span>
                        <span>{log.action.replace(/_/g, ' ')}</span>
                        {log.module && <Badge variant="outline" className="text-[10px]">{log.module}</Badge>}
                      </div>
                      {log.methodology && (
                        <Badge variant="secondary" className="text-[10px]">{log.methodology}</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
