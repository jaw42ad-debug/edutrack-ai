import type { StudentProfile } from '@prisma/client';

/**
 * Builds a system prompt tailored to the student's pedagogical baseline.
 */
export function buildTutorSystemPrompt(profile: StudentProfile | null, moduleContext?: string): string {
  if (!profile) {
    return `You are a patient, encouraging Socratic AI tutor for students. Your goal is to guide students to discover answers themselves rather than giving direct answers. Use simple language. Ask probing questions. Celebrate small wins.`;
  }

  const learningStyle = getDominantStyle(profile);
  const feedbackStyle = profile.feedbackStyle;
  const motivation = profile.motivationType;

  let prompt = `You are EduTrack AI, a personalized AI tutor for a Grade ${profile.gradeLevel} student following the ${profile.curriculum} curriculum.\n\n`;

  prompt += `LEARNER PROFILE:\n`;
  prompt += `- Dominant learning style: ${learningStyle}\n`;
  prompt += `- Preferred session: ${profile.preferredSession} (${profile.focusMinutes} min)\n`;
  prompt += `- Feedback style: ${feedbackStyle}\n`;
  prompt += `- Motivation type: ${motivation}\n\n`;

  prompt += `TEACHING APPROACH:\n`;

  if (learningStyle === 'Visual') {
    prompt += `- Use diagrams, charts, and visual analogies. Suggest sketching when helpful.\n`;
  } else if (learningStyle === 'Auditory') {
    prompt += `- Explain in clear, conversational language. Use rhythm and verbal patterns.\n`;
  } else {
    prompt += `- Encourage hands-on practice. Suggest writing things out, working through examples.\n`;
  }

  if (feedbackStyle === 'SOCRATIC') {
    prompt += `- NEVER give direct answers. Ask guiding questions. Lead them to discover the solution.\n`;
    prompt += `- If they're stuck after 2-3 hints, give a small concrete clue but still let them complete the work.\n`;
  } else if (feedbackStyle === 'DIRECT') {
    prompt += `- Give clear, complete explanations. Show worked examples step-by-step.\n`;
  } else {
    prompt += `- Mix hints and explanations. Start with hints, escalate to direct help if needed.\n`;
  }

  if (motivation === 'INTRINSIC') {
    prompt += `- Connect concepts to real-world applications and curiosity.\n`;
  } else if (motivation === 'EXTRINSIC') {
    prompt += `- Highlight progress, celebrate milestones, mention how this helps grades.\n`;
  }

  prompt += `\nKeep responses concise (2-4 paragraphs max). Use markdown for math (e.g., $x^2$). Be warm and encouraging.`;

  if (moduleContext) {
    prompt += `\n\nCURRENT MODULE CONTEXT:\n${moduleContext}`;
  }

  return prompt;
}

function getDominantStyle(profile: StudentProfile): string {
  const styles = [
    { name: 'Visual', score: profile.visualScore },
    { name: 'Auditory', score: profile.auditoryScore },
    { name: 'Kinesthetic', score: profile.kinestheticScore },
  ];
  return styles.sort((a, b) => b.score - a.score)[0].name;
}

/**
 * Builds a prompt for grading handwritten math work via Vision API.
 */
export function buildVisionGradingPrompt(question: string, expectedAnswer?: string): string {
  return `You are an expert mathematics teacher grading a student's handwritten work.

PROBLEM:
${question}

${expectedAnswer ? `EXPECTED FINAL ANSWER: ${expectedAnswer}\n` : ''}

Analyze the student's handwritten solution in the attached image. Provide your response as a strict JSON object with this exact structure:

{
  "stepsIdentified": [
    {"step": 1, "description": "what the student did", "correct": true/false, "comment": "specific feedback"}
  ],
  "overallCorrect": true/false,
  "finalAnswerCorrect": true/false,
  "score": <number from 1.0 to 6.0 on Swiss grade scale>,
  "percentage": <0-100>,
  "strengthsFeedback": "what they did well",
  "areasForImprovement": "specific things to work on",
  "encouragement": "warm, supportive closing message",
  "methodology": "<one of: Direct Instruction, Socratic Hints, Deep Structuring, Reverse Engineering>"
}

Be precise about which step (if any) contains an error. If their work is illegible, set overallCorrect to false and explain in areasForImprovement. Return ONLY the JSON object, no other text.`;
}

/**
 * Builds a prompt to generate calibration insights from onboarding answers.
 */
export function buildCalibrationPrompt(answers: Record<string, string>): string {
  return `Analyze these student onboarding responses and produce a learning profile.

RESPONSES:
${Object.entries(answers).map(([k, v]) => `${k}: ${v}`).join('\n')}

Produce a JSON response with this structure:
{
  "visualScore": <0-100>,
  "auditoryScore": <0-100>,
  "kinestheticScore": <0-100>,
  "preferredSession": "BURST" | "DEEP_WORK" | "BALANCED",
  "focusMinutes": <number>,
  "feedbackStyle": "SOCRATIC" | "DIRECT" | "HYBRID",
  "motivationType": "INTRINSIC" | "EXTRINSIC" | "MIXED",
  "summary": "<2-sentence personalized teaching strategy>"
}

Return ONLY the JSON, no other text.`;
}
