import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getOpenAIClient, getOpenAIModel } from '@/lib/openai';
import { buildTutorSystemPrompt } from '@/lib/ai-prompts';
import { logActivity } from '@/lib/audit';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const { sessionId, message, moduleContext } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 });
    }

    const openai = await getOpenAIClient();
    if (!openai) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please contact your administrator.' },
        { status: 503 }
      );
    }

    // Get or create chat session
    let chatSession = sessionId
      ? await prisma.chatSession.findUnique({
          where: { id: sessionId },
          include: { messages: { orderBy: { createdAt: 'asc' } } },
        })
      : null;

    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: {
          userId,
          title: message.slice(0, 50),
          context: moduleContext || null,
        },
        include: { messages: true },
      });
    }

    // Verify ownership
    if (chatSession.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Save user message
    await prisma.chatMessage.create({
      data: { sessionId: chatSession.id, role: 'USER', content: message },
    });

    // Build conversation
    const profile = await prisma.studentProfile.findUnique({ where: { userId } });
    const systemPrompt = buildTutorSystemPrompt(profile, moduleContext);

    const conversationHistory = chatSession.messages.map((m) => ({
      role: m.role.toLowerCase() as 'user' | 'assistant' | 'system',
      content: m.content,
    }));

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...conversationHistory,
      { role: 'user' as const, content: message },
    ];

    const model = await getOpenAIModel();
    const completion = await openai.chat.completions.create({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 800,
    });

    const reply = completion.choices[0]?.message?.content || 'I had trouble generating a response.';
    const tokensUsed = completion.usage?.total_tokens || 0;

    // Save assistant message
    const savedMessage = await prisma.chatMessage.create({
      data: {
        sessionId: chatSession.id,
        role: 'ASSISTANT',
        content: reply,
        tokensUsed,
      },
    });

    // Update session timestamp
    await prisma.chatSession.update({
      where: { id: chatSession.id },
      data: { updatedAt: new Date() },
    });

    await logActivity({
      userId,
      action: 'tutor_message',
      category: 'AI Tutoring',
      methodology: profile?.feedbackStyle === 'SOCRATIC' ? 'Socratic Hints' : 'Direct Instruction',
      metadata: { tokensUsed, sessionId: chatSession.id },
    });

    return NextResponse.json({
      sessionId: chatSession.id,
      message: {
        id: savedMessage.id,
        role: 'ASSISTANT',
        content: reply,
        createdAt: savedMessage.createdAt,
      },
    });
  } catch (error: any) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: error.message || 'Chat request failed' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const url = new URL(req.url);
  const sessionId = url.searchParams.get('sessionId');

  if (sessionId) {
    const chatSession = await prisma.chatSession.findUnique({
      where: { id: sessionId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!chatSession || chatSession.userId !== userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(chatSession);
  }

  const sessions = await prisma.chatSession.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    take: 20,
  });

  return NextResponse.json(sessions);
}
