import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getOpenAIClient, getVisionModel } from '@/lib/openai';
import { buildVisionGradingPrompt } from '@/lib/ai-prompts';
import { logActivity } from '@/lib/audit';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const body = await req.json();
    const { assessmentId, responses, imageBase64, durationSeconds } = body;

    if (!assessmentId) {
      return NextResponse.json({ error: 'Assessment ID required' }, { status: 400 });
    }

    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: { module: { include: { subject: true } } },
    });

    if (!assessment) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
    }

    const questions = JSON.parse(assessment.questionsJson);

    let score = 0;
    let percentage = 0;
    let feedback: any = {};
    let visionAnalysis: string | null = null;
    let methodology = 'Standard Assessment';

    // Handle MCQ grading
    if (assessment.type === 'MCQ' || (responses && Array.isArray(responses))) {
      const mcqQuestions = questions.filter((q: any) => q.type === 'mcq' || q.type === 'multiple_choice');
      let correctCount = 0;

      const perQuestionFeedback: any[] = [];
      mcqQuestions.forEach((q: any, idx: number) => {
        const userAnswer = responses?.[idx];
        const isCorrect = userAnswer === q.correctAnswer;
        if (isCorrect) correctCount++;
        perQuestionFeedback.push({
          questionId: q.id || idx,
          correct: isCorrect,
          userAnswer,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        });
      });

      percentage = mcqQuestions.length > 0 ? Math.round((correctCount / mcqQuestions.length) * 100) : 0;
      // Convert percentage to Swiss grade (1.0 - 6.0)
      score = Math.round((1 + (percentage / 100) * 5) * 10) / 10;

      feedback = { mcq: perQuestionFeedback };
      methodology = 'Direct Assessment';
    }

    // Handle handwritten / Vision AI grading
    if ((assessment.type === 'HANDWRITTEN' || assessment.type === 'MIXED') && imageBase64) {
      const openai = await getOpenAIClient();
      if (!openai) {
        return NextResponse.json(
          { error: 'OpenAI not configured for Vision grading' },
          { status: 503 }
        );
      }

      const handwrittenQuestion = questions.find((q: any) => q.type === 'handwritten') || questions[0];
      const visionPrompt = buildVisionGradingPrompt(
        handwrittenQuestion.question || handwrittenQuestion.text || 'Solve the problem.',
        handwrittenQuestion.expectedAnswer
      );

      const visionModel = await getVisionModel();
      const completion = await openai.chat.completions.create({
        model: visionModel,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: visionPrompt },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`,
                },
              },
            ],
          },
        ],
        temperature: 0.2,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      });

      const text = completion.choices[0]?.message?.content || '{}';
      try {
        const visionResult = JSON.parse(text);
        score = visionResult.score || score || 4.0;
        percentage = visionResult.percentage || percentage || 65;
        visionAnalysis = JSON.stringify(visionResult);
        methodology = visionResult.methodology || 'Deep Structuring';
        feedback = { ...feedback, vision: visionResult };
      } catch (e) {
        console.error('Failed to parse vision result:', e);
        visionAnalysis = text;
        score = score || 4.0;
        percentage = percentage || 60;
      }
    }

    // Store the attempt
    const attempt = await prisma.assessmentAttempt.create({
      data: {
        assessmentId,
        userId,
        score,
        percentage,
        responsesJson: responses ? JSON.stringify(responses) : null,
        feedbackJson: JSON.stringify(feedback),
        visionAnalysis,
        status: 'GRADED',
        submittedAt: new Date(),
        gradedAt: new Date(),
        durationSeconds: durationSeconds || null,
        aiMethodology: methodology,
      },
    });

    // Update enrollment progress
    await prisma.enrollment.updateMany({
      where: { userId, moduleId: assessment.moduleId },
      data: {
        progress: 100,
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });

    await logActivity({
      userId,
      action: 'assessment_submitted',
      category: assessment.module.subject.name,
      subject: assessment.module.subject.name,
      module: assessment.module.title,
      methodology,
      grade: score,
      durationSeconds: durationSeconds || undefined,
      metadata: { assessmentId, percentage, type: assessment.type },
    });

    return NextResponse.json({
      attemptId: attempt.id,
      score,
      percentage,
      feedback,
      methodology,
    });
  } catch (error: any) {
    console.error('Assessment error:', error);
    return NextResponse.json(
      { error: error.message || 'Assessment submission failed' },
      { status: 500 }
    );
  }
}
