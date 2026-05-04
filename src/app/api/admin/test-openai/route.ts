import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getOpenAIClient, getOpenAIModel } from '@/lib/openai';

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const openai = await getOpenAIClient();
    if (!openai) {
      return NextResponse.json({ ok: false, message: 'No API key configured' });
    }

    const model = await getOpenAIModel();
    const completion = await openai.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'Reply with the single word: OK' }],
      max_tokens: 5,
    });

    const reply = completion.choices[0]?.message?.content?.trim() || '';
    return NextResponse.json({
      ok: true,
      message: `Connected. Model "${model}" replied: "${reply}"`,
      model,
    });
  } catch (error: any) {
    return NextResponse.json({
      ok: false,
      message: error.message || 'Connection test failed',
    });
  }
}
