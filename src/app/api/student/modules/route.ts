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

  const subjects = await prisma.subject.findMany({
    include: {
      modules: {
        orderBy: { order: 'asc' },
        include: {
          enrollments: {
            where: { userId },
          },
          assessments: {
            select: { id: true, type: true, title: true },
          },
        },
      },
    },
  });

  return NextResponse.json(subjects);
}
