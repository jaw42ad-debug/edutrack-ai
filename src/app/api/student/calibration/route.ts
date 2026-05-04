import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getOpenAIClient, getOpenAIModel } from '@/lib/openai';
import { buildCalibrationPrompt } from '@/lib/ai-prompts';
import { logActivity } from '@/lib/audit';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const { answers } = await req.json();

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'Answers required' }, { status: 400 });
    }

    // Try AI calibration first, fall back to rule-based if AI unavailable
    const openai = await getOpenAIClient();
    let profileData: any = null;

    if (openai) {
      try {
        const model = await getOpenAIModel();
        const completion = await openai.chat.completions.create({
          model,
          messages: [
            { role: 'system', content: 'You are an educational psychologist analyzing student onboarding responses.' },
            { role: 'user', content: buildCalibrationPrompt(answers) },
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' },
        });

        const text = completion.choices[0]?.message?.content || '';
        profileData = JSON.parse(text);
      } catch (e) {
        console.error('AI calibration failed, using rule-based:', e);
      }
    }

    // Rule-based fallback
    if (!profileData) {
      profileData = ruleBasedCalibration(answers);
    }

    // Save profile
    const profile = await prisma.studentProfile.upsert({
      where: { userId },
      update: {
        visualScore: clampScore(profileData.visualScore),
        auditoryScore: clampScore(profileData.auditoryScore),
        kinestheticScore: clampScore(profileData.kinestheticScore),
        preferredSession: profileData.preferredSession || 'BURST',
        focusMinutes: profileData.focusMinutes || 25,
        feedbackStyle: profileData.feedbackStyle || 'SOCRATIC',
        motivationType: profileData.motivationType || 'INTRINSIC',
        isCalibrated: true,
        calibratedAt: new Date(),
      },
      create: {
        userId,
        visualScore: clampScore(profileData.visualScore),
        auditoryScore: clampScore(profileData.auditoryScore),
        kinestheticScore: clampScore(profileData.kinestheticScore),
        preferredSession: profileData.preferredSession || 'BURST',
        focusMinutes: profileData.focusMinutes || 25,
        feedbackStyle: profileData.feedbackStyle || 'SOCRATIC',
        motivationType: profileData.motivationType || 'INTRINSIC',
        isCalibrated: true,
        calibratedAt: new Date(),
      },
    });

    await logActivity({
      userId,
      action: 'profile_calibrated',
      category: 'Onboarding',
      methodology: 'Pedagogical Baseline Assessment',
      metadata: { summary: profileData.summary },
    });

    return NextResponse.json({
      profile,
      summary: profileData.summary || 'Your personalized learning profile is ready.',
    });
  } catch (error: any) {
    console.error('Calibration error:', error);
    return NextResponse.json({ error: error.message || 'Calibration failed' }, { status: 500 });
  }
}

function clampScore(n: any): number {
  const num = typeof n === 'number' ? n : parseInt(n) || 50;
  return Math.min(100, Math.max(0, num));
}

function ruleBasedCalibration(answers: Record<string, string>): any {
  // Simple rule-based fallback
  const styleAnswer = (answers.learningStyle || '').toLowerCase();
  const visualScore = styleAnswer.includes('visual') || styleAnswer.includes('graph') ? 80 : 50;
  const auditoryScore = styleAnswer.includes('listen') || styleAnswer.includes('audio') ? 80 : 50;
  const kinestheticScore = styleAnswer.includes('hands') || styleAnswer.includes('write') ? 80 : 50;

  const sessionAnswer = (answers.session || '').toLowerCase();
  const preferredSession = sessionAnswer.includes('deep') || sessionAnswer.includes('long')
    ? 'DEEP_WORK' : 'BURST';

  const feedbackAnswer = (answers.feedback || '').toLowerCase();
  const feedbackStyle = feedbackAnswer.includes('hint') || feedbackAnswer.includes('socratic')
    ? 'SOCRATIC' : 'DIRECT';

  const motivationAnswer = (answers.motivation || '').toLowerCase();
  const motivationType = motivationAnswer.includes('real') || motivationAnswer.includes('curio')
    ? 'INTRINSIC' : 'EXTRINSIC';

  return {
    visualScore,
    auditoryScore,
    kinestheticScore,
    preferredSession,
    focusMinutes: preferredSession === 'DEEP_WORK' ? 50 : 25,
    feedbackStyle,
    motivationType,
    summary: 'Your learning profile has been configured based on your responses. The AI tutor will adapt to your style.',
  };
}
