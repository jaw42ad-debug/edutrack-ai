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

  const [attempts, activityLogs, enrollments] = await Promise.all([
    prisma.assessmentAttempt.findMany({
      where: { userId },
      include: { assessment: { include: { module: { include: { subject: true } } } } },
      orderBy: { submittedAt: 'desc' },
      take: 20,
    }),
    prisma.activityLog.findMany({ where: { userId } }),
    prisma.enrollment.findMany({
      where: { userId, status: 'COMPLETED' },
      include: { module: { include: { competencyMaps: true } } },
    }),
  ]);

  const grades = attempts.filter((a) => a.score !== null).map((a) => a.score!);
  const averageGrade = grades.length ? grades.reduce((a, b) => a + b, 0) / grades.length : null;

  const subjectHours: Record<string, number> = {};
  activityLogs.forEach((log) => {
    if (log.subject && log.durationSeconds) {
      subjectHours[log.subject] = (subjectHours[log.subject] || 0) + log.durationSeconds / 3600;
    }
  });

  const competencies = new Set<string>();
  enrollments.forEach((e) => {
    e.module.competencyMaps.forEach((m) => competencies.add(m.competencyId));
  });

  return NextResponse.json({
    averageGrade: averageGrade ? Math.round(averageGrade * 10) / 10 : null,
    attemptsCount: attempts.length,
    competenciesCompleted: competencies.size,
    subjectHours,
    recentAttempts: attempts.slice(0, 10),
  });
}
