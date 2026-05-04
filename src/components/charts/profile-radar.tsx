'use client';

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface ProfileRadarProps {
  profile: {
    visualScore: number;
    auditoryScore: number;
    kinestheticScore: number;
    focusMinutes: number;
    feedbackStyle: string;
    motivationType: string;
  };
  height?: number;
}

export function ProfileRadar({ profile, height = 300 }: ProfileRadarProps) {
  const data = [
    { axis: 'Visual', value: profile.visualScore },
    { axis: 'Auditory', value: profile.auditoryScore },
    { axis: 'Kinesthetic', value: profile.kinestheticScore },
    { axis: 'Focus', value: Math.min(100, (profile.focusMinutes / 60) * 100) },
    { axis: 'Socratic', value: profile.feedbackStyle === 'SOCRATIC' ? 90 : profile.feedbackStyle === 'HYBRID' ? 60 : 30 },
    { axis: 'Intrinsic', value: profile.motivationType === 'INTRINSIC' ? 90 : profile.motivationType === 'MIXED' ? 60 : 30 },
  ];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis dataKey="axis" tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
        <Radar
          name="Profile"
          dataKey="value"
          stroke="hsl(var(--accent))"
          fill="hsl(var(--accent))"
          fillOpacity={0.3}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
