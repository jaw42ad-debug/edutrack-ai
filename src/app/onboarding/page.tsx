'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ProfileRadar } from '@/components/charts/profile-radar';
import { ArrowLeft, ArrowRight, BrainCircuit, Loader2, Sparkles } from 'lucide-react';

interface Question {
  key: string;
  question: string;
  description: string;
  options: { value: string; label: string; description: string }[];
}

const QUESTIONS: Question[] = [
  {
    key: 'learningStyle',
    question: 'How do you learn new concepts best?',
    description: 'Pick the option that feels most natural to you.',
    options: [
      { value: 'visual_graphs_and_diagrams', label: 'Visual', description: 'Diagrams, charts, color-coded notes' },
      { value: 'auditory_listening_and_discussion', label: 'Auditory', description: 'Listening to explanations, discussions' },
      { value: 'kinesthetic_writing_and_solving', label: 'Kinesthetic', description: 'Writing things out, solving problems by hand' },
    ],
  },
  {
    key: 'session',
    question: 'How does your focus work?',
    description: 'Pomodoro-style bursts or longer deep-work blocks?',
    options: [
      { value: 'short_burst_pomodoro', label: 'Short bursts', description: '25-minute focused sessions with breaks' },
      { value: 'deep_work_long_sessions', label: 'Deep work', description: '50–90 minute deep focus blocks' },
      { value: 'balanced_mix', label: 'Balanced', description: 'A mix depending on the subject' },
    ],
  },
  {
    key: 'feedback',
    question: 'When you\'re stuck on a problem, what helps most?',
    description: 'How should the AI tutor support you?',
    options: [
      { value: 'socratic_hints_let_me_discover', label: 'Hints only', description: 'Guide me with questions, let me discover the answer' },
      { value: 'direct_show_me_the_solution', label: 'Show the solution', description: 'Walk me through it step by step' },
      { value: 'hybrid_hints_then_solution', label: 'Hybrid', description: 'Hints first, full solution if I\'m still stuck' },
    ],
  },
  {
    key: 'motivation',
    question: 'What motivates you to keep learning?',
    description: 'Real-world relevance or grades and progress?',
    options: [
      { value: 'real_world_curiosity_intrinsic', label: 'Curiosity', description: 'Real-world examples, deeper understanding' },
      { value: 'grades_gamification_extrinsic', label: 'Achievement', description: 'Grades, streaks, badges, levelling up' },
      { value: 'mixed_both', label: 'Both', description: 'A blend of the two' },
    ],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const currentQuestion = QUESTIONS[step];
  const progress = ((step + 1) / (QUESTIONS.length + 1)) * 100;
  const isAnswered = currentQuestion ? Boolean(answers[currentQuestion.key]) : true;
  const isLastQuestion = step === QUESTIONS.length - 1;

  function selectOption(value: string) {
    setAnswers({ ...answers, [currentQuestion.key]: value });
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const res = await fetch('/api/student/calibration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Calibration failed');
      setResult(data);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-secondary/20">
        <Card className="w-full max-w-3xl animate-fade-in">
          <CardHeader className="text-center">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-accent" />
            </div>
            <CardTitle className="text-3xl">Your Pedagogical Baseline</CardTitle>
            <CardDescription className="text-base mt-2">{result.summary}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <ProfileRadar profile={result.profile} height={320} />
              <div className="space-y-3">
                <ProfileStat label="Visual" value={result.profile.visualScore} />
                <ProfileStat label="Auditory" value={result.profile.auditoryScore} />
                <ProfileStat label="Kinesthetic" value={result.profile.kinestheticScore} />
                <div className="pt-3 space-y-2 text-sm">
                  <Row label="Session" value={result.profile.preferredSession.replace('_', ' ')} />
                  <Row label="Focus" value={`${result.profile.focusMinutes} min`} />
                  <Row label="Feedback" value={result.profile.feedbackStyle} />
                  <Row label="Motivation" value={result.profile.motivationType} />
                </div>
              </div>
            </div>
            <Button className="w-full mt-8" size="lg" onClick={() => router.push('/student')}>
              Enter your dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-secondary/20">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <BrainCircuit className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight">Calibration Matrix</span>
        </div>

        <Progress value={progress} className="mb-6" />

        <Card>
          <CardHeader>
            <div className="text-xs uppercase tracking-wider text-accent font-mono mb-2">
              Question {step + 1} of {QUESTIONS.length}
            </div>
            <CardTitle className="text-2xl">{currentQuestion.question}</CardTitle>
            <CardDescription>{currentQuestion.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentQuestion.options.map((opt) => {
              const selected = answers[currentQuestion.key] === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => selectOption(opt.value)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selected ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/40'
                  }`}
                >
                  <div className="font-semibold">{opt.label}</div>
                  <div className="text-sm text-muted-foreground mt-1">{opt.description}</div>
                </button>
              );
            })}

            <div className="flex justify-between gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                disabled={step === 0}
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              {isLastQuestion ? (
                <Button onClick={handleSubmit} disabled={!isAnswered || submitting}>
                  {submitting ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Calibrating...</>
                  ) : (
                    <>Generate profile <Sparkles className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              ) : (
                <Button onClick={() => setStep(step + 1)} disabled={!isAnswered}>
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProfileStat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="font-mono text-muted-foreground">{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
        <div className="h-full bg-accent transition-all" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-border pb-1">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium capitalize">{value.toLowerCase()}</span>
    </div>
  );
}
