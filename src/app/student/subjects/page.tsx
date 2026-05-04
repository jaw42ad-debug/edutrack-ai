'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, ChevronRight } from 'lucide-react';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/modules')
      .then((r) => r.json())
      .then((data) => {
        setSubjects(data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8"><div className="h-32 skeleton rounded-lg" /></div>;
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold tracking-tight">Subjects</h1>
        <p className="text-muted-foreground mt-2">All your courses, organized by curriculum.</p>
      </div>

      <div className="space-y-6">
        {subjects.map((subj) => (
          <Card key={subj.id}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl shrink-0"
                  style={{ backgroundColor: `${subj.color}20`, color: subj.color }}
                >
                  {subj.icon}
                </div>
                <div className="flex-1">
                  <h2 className="font-display text-2xl font-semibold">{subj.name}</h2>
                  {subj.description && <p className="text-sm text-muted-foreground">{subj.description}</p>}
                </div>
                <Badge variant="secondary" className="font-mono">{subj.code}</Badge>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                {subj.modules.length === 0 && (
                  <div className="col-span-2 text-sm text-muted-foreground text-center py-8">
                    No modules yet for this subject.
                  </div>
                )}
                {subj.modules.map((module: any) => {
                  const enrollment = module.enrollments?.[0];
                  const status = enrollment?.status || 'NOT_STARTED';
                  const progress = enrollment?.progress || 0;
                  return (
                    <Link
                      key={module.id}
                      href={`/student/module/${module.slug}`}
                      className="group p-4 rounded-lg border border-border hover:border-accent/40 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold truncate">{module.title}</div>
                          {module.description && (
                            <div className="text-xs text-muted-foreground line-clamp-2 mt-1">{module.description}</div>
                          )}
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0 mt-1" />
                      </div>
                      <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {module.estimatedMinutes} min
                        </div>
                        <Badge variant="outline" className="text-[10px]">{module.difficulty}</Badge>
                        {status === 'COMPLETED' && <Badge variant="success">Completed</Badge>}
                        {status === 'IN_PROGRESS' && <Badge variant="warning">In Progress</Badge>}
                      </div>
                      {progress > 0 && progress < 100 && <Progress value={progress} className="mt-3 h-1" />}
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
