'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

export default function TimetablePage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/student/timetable')
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <div className="p-8"><div className="h-96 skeleton rounded-lg" /></div>;
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold tracking-tight">Weekly Timetable</h1>
        <p className="text-muted-foreground mt-2">
          Personalized for {data.profile?.preferredSession?.replace('_', ' ').toLowerCase()} sessions
          ({data.profile?.focusMinutes} min each)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {data.timetable.map((day: any) => (
          <Card key={day.day} className="overflow-hidden">
            <div className="bg-primary text-primary-foreground px-4 py-3">
              <div className="font-display font-semibold">{day.day}</div>
            </div>
            <CardContent className="p-3 space-y-2">
              {day.slots.map((slot: any, i: number) => (
                <Link
                  key={i}
                  href={slot.moduleSlug ? `/student/module/${slot.moduleSlug}` : '/student/subjects'}
                  className="block p-3 rounded-md border border-border hover:border-accent/40 transition-all"
                  style={{ borderLeftColor: slot.color, borderLeftWidth: 3 }}
                >
                  <div className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {slot.startTime}
                  </div>
                  <div className="font-semibold text-sm mt-1 flex items-center gap-1">
                    <span>{slot.icon}</span> {slot.subject}
                  </div>
                  <div className="text-xs text-muted-foreground line-clamp-2 mt-1">{slot.moduleTitle}</div>
                  <Badge variant="secondary" className="mt-2 text-[10px]">{slot.durationMinutes} min</Badge>
                </Link>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
