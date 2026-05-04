import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;

  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  const subjects = await prisma.subject.findMany({
    include: {
      modules: {
        orderBy: { order: 'asc' },
        take: 3,
      },
    },
  });

  const sessionMinutes = profile?.focusMinutes || 25;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Build weekly schedule based on profile
  const timetable = days.map((day, dayIdx) => {
    const slots: any[] = [];
    let currentMinute = 9 * 60; // 9:00 AM start

    // Rotate subjects across days
    const rotated = [...subjects.slice(dayIdx % subjects.length), ...subjects.slice(0, dayIdx % subjects.length)];

    rotated.slice(0, 4).forEach((subj, i) => {
      const module = subj.modules[i % Math.max(1, subj.modules.length)];
      slots.push({
        startTime: `${Math.floor(currentMinute / 60).toString().padStart(2, '0')}:${(currentMinute % 60).toString().padStart(2, '0')}`,
        durationMinutes: sessionMinutes,
        subject: subj.name,
        subjectCode: subj.code,
        moduleId: module?.id,
        moduleTitle: module?.title || 'Free study',
        moduleSlug: module?.slug,
        color: subj.color,
        icon: subj.icon,
      });
      currentMinute += sessionMinutes + 10; // 10 min break

      // Add a break in the middle
      if (i === 1) currentMinute += 30;
    });

    return { day, slots };
  });

  return NextResponse.json({ timetable, profile });
}
