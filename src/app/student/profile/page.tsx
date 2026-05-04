'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProfileRadar } from '@/components/charts/profile-radar';
import { Sparkles } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetch('/api/student/profile').then((r) => r.json()).then(setProfile);
  }, []);

  if (!profile) return <div className="p-8"><div className="h-96 skeleton rounded-lg" /></div>;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <h1 className="font-display text-4xl font-bold tracking-tight mb-2">Your Profile</h1>
      <p className="text-muted-foreground mb-8">Pedagogical baseline and learning preferences.</p>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Pedagogical Baseline</CardTitle></CardHeader>
          <CardContent>
            <ProfileRadar profile={profile} height={300} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Learning Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Stat label="Curriculum" value={profile.curriculum} />
            <Stat label="Grade level" value={profile.gradeLevel} />
            <Stat label="Preferred session" value={profile.preferredSession.replace('_', ' ')} />
            <Stat label="Focus duration" value={`${profile.focusMinutes} minutes`} />
            <Stat label="Feedback style" value={profile.feedbackStyle} />
            <Stat label="Motivation" value={profile.motivationType} />
            <div className="pt-4">
              <Button variant="outline" className="gap-2 w-full" onClick={() => router.push('/onboarding')}>
                <Sparkles className="w-4 h-4" /> Recalibrate profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center pb-2 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium capitalize">{(value || '').toLowerCase()}</span>
    </div>
  );
}
