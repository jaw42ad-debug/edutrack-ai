import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { encrypt, decrypt } from '@/lib/crypto';

const SECRET_KEYS = ['OPENAI_API_KEY'];

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const settings = await prisma.systemSetting.findMany();

  // Mask secret values
  const masked = settings.map((s) => ({
    ...s,
    value: s.isSecret ? maskSecret(s.value ? decrypt(s.value) : '') : s.value,
    rawValueExists: Boolean(s.value),
  }));

  return NextResponse.json(masked);
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const { key, value, description } = await req.json();

    if (!key || typeof key !== 'string') {
      return NextResponse.json({ error: 'Key is required' }, { status: 400 });
    }

    const isSecret = SECRET_KEYS.includes(key);
    const storedValue = isSecret && value ? encrypt(value) : (value || '');

    const setting = await prisma.systemSetting.upsert({
      where: { key },
      update: {
        value: storedValue,
        isSecret,
        description: description || undefined,
        updatedBy: (session.user as any).id,
      },
      create: {
        key,
        value: storedValue,
        isSecret,
        description: description || null,
        updatedBy: (session.user as any).id,
      },
    });

    return NextResponse.json({
      ...setting,
      value: isSecret ? maskSecret(value || '') : setting.value,
    });
  } catch (error: any) {
    console.error('Settings error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const url = new URL(req.url);
  const key = url.searchParams.get('key');
  if (!key) return NextResponse.json({ error: 'Key required' }, { status: 400 });

  await prisma.systemSetting.delete({ where: { key } }).catch(() => null);
  return NextResponse.json({ success: true });
}

function maskSecret(value: string): string {
  if (!value) return '';
  if (value.length <= 8) return '••••••••';
  return value.slice(0, 4) + '••••••••' + value.slice(-4);
}
