'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ProfileRadar } from '@/components/charts/profile-radar';
import { gradeToColor, formatDuration } from '@/lib/utils';
import { ArrowRight, BookOpen, Brain, Clock, Sparkles, TrendingUp } from 'lucide-react';

export default function StudentDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/student/profile').then((r) => r.json()),
      fetch('/api/student/modules').then((r) => r.json()),
    ])
      .then(([profileData, subjectsData]) => {
        if (profileData.error) {
          router.push('/onboarding');
          return;
        }
        if (!profileData.isCalibrated) {
          router.push('/onboarding');
          return;
        }
        setProfile(profileData);
        setSubjects(subjectsData);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <div className="h-8 w-48 skeleton rounded" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-32 skeleton rounded-lg" />
          <div className="h-32 skeleton rounded-lg" />
          <div className="h-32 skeleton rounded-lg" />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const totalModules = subjects.reduce((s, x) => s + x.modules.length, 0);
  const completedModules = subjects.reduce(
    (s, x) => s + x.modules.filter((m: any) => m.enrollments?.[0]?.status === 'COMPLETED').length,
    0
  );
  const inProgressModules = subjects.reduce(
    (s, x) => s + x.modules.filter((m: any) => m.enrollments?.[0]?.status === 'IN_PROGRESS').length,
    0
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground font-mono">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            Welcome back, {profile.user.name.split(' ')[0]}.
          </h1>
          <p className="text-muted-foreground mt-2">
            {profile.curriculum} · {profile.gradeLevel}
          </p>
        </div>
        <Link href="/student/chat">
          <Button className="gap-2">
            <Sparkles className="w-4 h-4" /> Ask AI Tutor
          </Button>
        </Link>
      </div>

      {/* Stat row */}
      <div className="grid md:grid-cols-3 gap-4">
        <StatCard
          icon={BookOpen}
          label="Modules"
          value={`${completedModules} / ${totalModules}`}
          subline={`${inProgressModules} in progress`}
        />
        <StatCard
          icon={TrendingUp}
          label="Focus Style"
          value={profile.preferredSession.replace('_', ' ')}
          subline={`${profile.focusMinutes} min sessions`}
        />
        <StatCard
          icon={Brain}
          label="Feedback Mode"
          value={profile.feedbackStyle}
          subline={profile.motivationType.toLowerCase() + ' motivated'}
        />
      </div>

      {/* Profile + subjects */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl">Pedagogical Baseline</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfileRadar profile={profile} height={260} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-xl">Today's Subjects</CardTitle>
            <Link href="/student/subjects">
              <Button variant="ghost" size="sm">View all <ArrowRight className="w-3 h-3 ml-1" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {subjects.slice(0, 4).map((subj) => {
              const totalProgress = subj.modules.length
                ? subj.modules.reduce((s: number, m: any) => s + (m.enrollments?.[0]?.progress || 0), 0) /
                  subj.modules.length
                : 0;
              const nextModule = subj.modules.find((m: any) => m.enrollments?.[0]?.status !== 'COMPLETED') ||
                subj.modules[0];

              return (
                <Link
                  key={subj.id}
                  href={nextModule ? `/student/module/${nextModule.slug}` : '/student/subjects'}
                  className="flex items-center gap-4 p-3 rounded-lg border border-border hover:border-accent/40 hover:bg-secondary/40 transition-all group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
                    style={{ backgroundColor: `${subj.color}20`, color: subj.color }}
                  >
                    {subj.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{subj.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {nextModule ? `Next: ${nextModule.title}` : 'No modules yet'}
                    </div>
                    <Progress value={totalProgress} className="mt-2 h-1" />
                  </div>
                  <Badge variant="secondary" className="font-mono">
                    {Math.round(totalProgress)}%
                  </Badge>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subline }: any) {
  return (
    <Card className="hover:border-accent/40 transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-muted-foreground">{label}</div>
          <Icon className="w-4 h-4 text-accent" />
        </div>
        <div className="text-2xl font-bold font-display capitalize">{value.toLowerCase()}</div>
        <div className="text-xs text-muted-foreground mt-1">{subline}</div>
      </CardContent>
    </Card>
  );
}
