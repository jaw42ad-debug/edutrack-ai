import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/audit';

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;

  const module = await prisma.module.findUnique({
    where: { slug: params.slug },
    include: {
      subject: true,
      assessments: true,
      enrollments: { where: { userId } },
      competencyMaps: { include: { competency: true } },
    },
  });

  if (!module) {
    return NextResponse.json({ error: 'Module not found' }, { status: 404 });
  }

  // Auto-enroll on first view
  if (module.enrollments.length === 0) {
    await prisma.enrollment.create({
      data: {
        userId,
        moduleId: module.id,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });

    await logActivity({
      userId,
      action: 'module_started',
      category: module.subject.name,
      subject: module.subject.name,
      module: module.title,
      methodology: 'Self-paced Discovery',
    });
  }

  return NextResponse.json(module);
}
