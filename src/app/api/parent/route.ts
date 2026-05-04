import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'PARENT') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const parentId = (session.user as any).id;

  const links = await prisma.parentLink.findMany({
    where: { parentId },
    include: {
      child: {
        include: {
          studentProfile: true,
          attempts: {
            include: {
              assessment: { include: { module: { include: { subject: true } } } },
            },
            orderBy: { submittedAt: 'desc' },
            take: 10,
          },
          activityLogs: {
            orderBy: { createdAt: 'desc' },
            take: 20,
          },
        },
      },
    },
  });

  const children = links.map((link) => {
    const child = link.child;
    const grades = child.attempts.filter((a) => a.score !== null).map((a) => a.score!);
    const avgGrade = grades.length ? grades.reduce((a, b) => a + b, 0) / grades.length : null;

    return {
      id: child.id,
      name: child.name,
      email: child.email,
      profile: child.studentProfile,
      averageGrade: avgGrade ? Math.round(avgGrade * 10) / 10 : null,
      assessmentsCompleted: child.attempts.length,
      recentAttempts: child.attempts,
      recentActivity: child.activityLogs,
    };
  });

  return NextResponse.json(children);
}
