import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { verifyAuditChain } from '@/lib/audit';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || ((session.user as any).role !== 'AUTHORITY' && (session.user as any).role !== 'ADMIN')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const url = new URL(req.url);
  const studentId = url.searchParams.get('studentId');

  // List all students with summary
  const students = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    select: {
      id: true,
      name: true,
      email: true,
      studentProfile: true,
      _count: {
        select: { attempts: true, activityLogs: true, enrollments: true },
      },
    },
  });

  if (!studentId) {
    // Return summary of all students
    return NextResponse.json({
      students,
      summary: {
        totalStudents: students.length,
        totalActivities: students.reduce((s, x) => s + x._count.activityLogs, 0),
        totalAssessments: students.reduce((s, x) => s + x._count.attempts, 0),
      },
    });
  }

  // Detailed view for one student
  const student = await prisma.user.findUnique({
    where: { id: studentId },
    include: {
      studentProfile: true,
      attempts: {
        include: {
          assessment: { include: { module: { include: { subject: true } } } },
        },
        orderBy: { submittedAt: 'desc' },
      },
      activityLogs: {
        orderBy: { createdAt: 'desc' },
      },
      enrollments: {
        include: {
          module: {
            include: {
              subject: true,
              competencyMaps: { include: { competency: true } },
            },
          },
        },
      },
    },
  });

  if (!student) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Verify audit chain integrity
  const chainValid = await verifyAuditChain(student.id);

  // Aggregate competency completion
  const completedCompetencies = new Set<string>();
  student.enrollments.forEach((e) => {
    if (e.status === 'COMPLETED') {
      e.module.competencyMaps.forEach((m) => completedCompetencies.add(m.competency.id));
    }
  });

  // Hours per subject
  const subjectHours: Record<string, number> = {};
  student.activityLogs.forEach((log) => {
    if (log.subject && log.durationSeconds) {
      subjectHours[log.subject] = (subjectHours[log.subject] || 0) + log.durationSeconds / 3600;
    }
  });

  // Methodology breakdown
  const methodologies: Record<string, number> = {};
  student.activityLogs.forEach((log) => {
    if (log.methodology) {
      methodologies[log.methodology] = (methodologies[log.methodology] || 0) + 1;
    }
  });

  return NextResponse.json({
    student: {
      id: student.id,
      name: student.name,
      email: student.email,
      profile: student.studentProfile,
    },
    chainValid,
    completedCompetencies: Array.from(completedCompetencies),
    subjectHours,
    methodologies,
    attempts: student.attempts,
    activityLogs: student.activityLogs,
    enrollments: student.enrollments,
  });
}
