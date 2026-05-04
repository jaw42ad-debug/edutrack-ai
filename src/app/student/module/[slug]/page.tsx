'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { gradeToColor, gradeToLabel, formatDuration } from '@/lib/utils';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Upload,
  X,
  XCircle,
} from 'lucide-react';

export default function ModulePage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [module, setModule] = useState<any>(null);
  const [tab, setTab] = useState<'lesson' | 'assessment'>('lesson');
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (slug) fetch(`/api/student/modules/${slug}`).then((r) => r.json()).then(setModule);
  }, [slug]);

  if (!module) return <div className="p-8"><div className="h-96 skeleton rounded-lg" /></div>;
  if (module.error) return <div className="p-8 text-destructive">{module.error}</div>;

  return (
    <div className="flex h-screen">
      {/* Main content area */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
          <Link href="/student/subjects" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-3 h-3" /> Back to subjects
          </Link>

          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">{module.subject.name}</Badge>
                <Badge variant="outline">{module.difficulty}</Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {module.estimatedMinutes} min
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">{module.title}</h1>
              {module.description && <p className="text-muted-foreground mt-2">{module.description}</p>}
            </div>
            <Button variant="outline" onClick={() => setChatOpen(!chatOpen)} className="gap-2 hidden md:flex">
              <Sparkles className="w-4 h-4" /> Tutor
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border mb-6">
            <button
              onClick={() => setTab('lesson')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === 'lesson' ? 'border-accent text-accent' : 'border-transparent text-muted-foreground'
              }`}
            >
              <BookOpen className="w-4 h-4 inline mr-1" /> Lesson
            </button>
            <button
              onClick={() => setTab('assessment')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === 'assessment' ? 'border-accent text-accent' : 'border-transparent text-muted-foreground'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 inline mr-1" /> Assessment ({module.assessments.length})
            </button>
          </div>

          {tab === 'lesson' && <LessonView module={module} />}
          {tab === 'assessment' && <AssessmentView module={module} />}
        </div>
      </div>

      {/* AI Tutor sidebar */}
      {chatOpen && (
        <TutorSidebar
          moduleContext={`Module: ${module.title}\nSubject: ${module.subject.name}\nLesson summary: ${module.description}`}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}

// ============== LESSON VIEW ==============
function LessonView({ module }: { module: any }) {
  return (
    <div className="space-y-6">
      {module.videoTitle && (
        <Card>
          <CardContent className="p-0">
            <div className="aspect-video bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground rounded-t-lg">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur flex items-center justify-center mx-auto mb-3">
                  <div className="w-0 h-0 border-l-[16px] border-l-white border-y-[10px] border-y-transparent ml-1" />
                </div>
                <div className="font-display text-xl">{module.videoTitle}</div>
                <div className="text-xs opacity-70 mt-1">Video lesson · {module.estimatedMinutes} min</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6 md:p-8 prose prose-sm max-w-none">
          <MarkdownLite content={module.contentMarkdown || ''} />
        </CardContent>
      </Card>

      {module.competencyMaps?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Curriculum Competencies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {module.competencyMaps.map((m: any) => (
                <div key={m.competency.id} className="flex items-center gap-3 p-2 rounded border border-border">
                  <Badge variant="outline" className="font-mono text-xs">{m.competency.code}</Badge>
                  <span className="text-sm">{m.competency.title}</span>
                  {m.competency.category && (
                    <Badge variant="secondary" className="ml-auto text-[10px]">{m.competency.category}</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Lightweight markdown rendering (supports headers, bold, lists, code, math)
function MarkdownLite({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: JSX.Element[] = [];
  let inList = false;
  let listItems: string[] = [];

  function flushList() {
    if (listItems.length) {
      elements.push(
        <ul key={elements.length} className="list-disc pl-6 space-y-1 my-3">
          {listItems.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: formatInline(item) }} />
          ))}
        </ul>
      );
      listItems = [];
    }
    inList = false;
  }

  function formatInline(text: string): string {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code class="px-1 py-0.5 bg-secondary rounded text-sm">$1</code>')
      .replace(/\$\$(.+?)\$\$/g, '<span class="block text-center py-2 font-mono text-base">$1</span>')
      .replace(/\$(.+?)\$/g, '<span class="font-mono">$1</span>');
  }

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ')) {
      flushList();
      elements.push(<h1 key={i} className="font-display text-3xl font-bold mt-6 mb-3">{trimmed.slice(2)}</h1>);
    } else if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(<h2 key={i} className="font-display text-2xl font-semibold mt-5 mb-2">{trimmed.slice(3)}</h2>);
    } else if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(<h3 key={i} className="font-display text-xl font-semibold mt-4 mb-2">{trimmed.slice(4)}</h3>);
    } else if (trimmed.startsWith('- ')) {
      listItems.push(trimmed.slice(2));
      inList = true;
    } else if (trimmed === '') {
      flushList();
    } else {
      flushList();
      elements.push(
        <p key={i} className="my-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }} />
      );
    }
  });
  flushList();

  return <>{elements}</>;
}

// ============== ASSESSMENT VIEW ==============
function AssessmentView({ module }: { module: any }) {
  const [activeAssessment, setActiveAssessment] = useState<any>(null);

  if (!module.assessments?.length) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No assessments available for this module yet.
        </CardContent>
      </Card>
    );
  }

  if (activeAssessment) {
    return (
      <AssessmentRunner
        assessment={activeAssessment}
        onComplete={() => setActiveAssessment(null)}
        onCancel={() => setActiveAssessment(null)}
      />
    );
  }

  return (
    <div className="space-y-3">
      {module.assessments.map((a: any) => (
        <Card key={a.id} className="hover:border-accent/40 transition-all cursor-pointer" onClick={() => setActiveAssessment(a)}>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              {a.type === 'HANDWRITTEN' ? <Camera className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            </div>
            <div className="flex-1">
              <div className="font-semibold">{a.title}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {a.type === 'HANDWRITTEN' ? 'Solve on paper, upload photo' : 'Multiple choice'} · {a.totalPoints} pts
              </div>
            </div>
            <Button size="sm">Start</Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ============== ASSESSMENT RUNNER ==============
function AssessmentRunner({ assessment, onComplete, onCancel }: any) {
  const questions = JSON.parse(assessment.questionsJson);
  const [responses, setResponses] = useState<Record<number, any>>({});
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [startedAt] = useState(Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isHandwritten = assessment.type === 'HANDWRITTEN' || assessment.type === 'MIXED';
  const isMcq = assessment.type === 'MCQ' || assessment.type === 'MIXED';
  const mcqQuestions = questions.filter((q: any) => q.type === 'mcq' || q.type === 'multiple_choice');
  const handwrittenQ = questions.find((q: any) => q.type === 'handwritten');

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function submit() {
    setSubmitting(true);
    try {
      const durationSeconds = Math.floor((Date.now() - startedAt) / 1000);
      const responseArray = mcqQuestions.map((_: any, i: number) => responses[i]);

      const res = await fetch('/api/student/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId: assessment.id,
          responses: isMcq ? responseArray : undefined,
          imageBase64: isHandwritten ? imageBase64 : undefined,
          durationSeconds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Result view
  if (result) {
    const visionData = result.feedback?.vision;
    const mcqFeedback = result.feedback?.mcq;

    return (
      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle className="text-2xl">Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className={`text-4xl font-display font-bold ${gradeToColor(result.score)}`}>
                {result.score.toFixed(1)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">Grade (1.0–6.0)</div>
            </div>
            <div>
              <div className="text-4xl font-display font-bold">{result.percentage}%</div>
              <div className="text-xs text-muted-foreground mt-1">Score</div>
            </div>
            <div>
              <div className="text-2xl font-display font-bold mt-2">{gradeToLabel(result.score)}</div>
              <div className="text-xs text-muted-foreground mt-1">Methodology: {result.methodology}</div>
            </div>
          </div>

          {visionData && (
            <div className="space-y-3 p-4 rounded-lg bg-secondary/30 border border-border">
              <h4 className="font-semibold flex items-center gap-2">
                <Camera className="w-4 h-4" /> Step-by-step Analysis
              </h4>
              {visionData.stepsIdentified?.map((step: any, i: number) => (
                <div key={i} className="flex gap-3 items-start">
                  {step.correct ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                  )}
                  <div className="text-sm">
                    <span className="font-medium">Step {step.step}:</span> {step.description}
                    {step.comment && <div className="text-muted-foreground italic">{step.comment}</div>}
                  </div>
                </div>
              ))}

              {visionData.strengthsFeedback && (
                <div className="text-sm pt-2 border-t border-border">
                  <span className="font-medium text-emerald-700">Strengths:</span> {visionData.strengthsFeedback}
                </div>
              )}
              {visionData.areasForImprovement && (
                <div className="text-sm">
                  <span className="font-medium text-amber-700">Improve:</span> {visionData.areasForImprovement}
                </div>
              )}
              {visionData.encouragement && (
                <div className="text-sm italic text-muted-foreground">{visionData.encouragement}</div>
              )}
            </div>
          )}

          {mcqFeedback && mcqFeedback.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold">Question-by-Question</h4>
              {mcqFeedback.map((f: any, i: number) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-md border border-border">
                  {f.correct ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                  )}
                  <div className="text-sm flex-1">
                    <div className="font-medium">{mcqQuestions[i]?.question}</div>
                    {!f.correct && f.explanation && (
                      <div className="text-muted-foreground italic mt-1">{f.explanation}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <Button className="w-full" onClick={onComplete}>Done</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-xl">{assessment.title}</CardTitle>
        <Button variant="ghost" size="icon" onClick={onCancel}><X className="w-4 h-4" /></Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* MCQ Questions */}
        {isMcq && mcqQuestions.map((q: any, i: number) => (
          <div key={i} className="space-y-3">
            <div className="font-medium">{i + 1}. {q.question}</div>
            <div className="space-y-2">
              {q.options.map((opt: string, optIdx: number) => {
                const selected = responses[i] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => setResponses({ ...responses, [i]: optIdx })}
                    className={`w-full text-left p-3 rounded-md border-2 text-sm transition-all ${
                      selected ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/40'
                    }`}
                  >
                    {String.fromCharCode(65 + optIdx)}. {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Handwritten upload */}
        {isHandwritten && handwrittenQ && (
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-secondary/30 border border-border">
              <div className="text-sm font-medium mb-1">Cognitive Proof</div>
              <div className="text-base">{handwrittenQ.question}</div>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageUpload}
                className="hidden"
              />
              {!imageBase64 ? (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full p-8 rounded-lg border-2 border-dashed border-border hover:border-accent/40 transition-all flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <Upload className="w-8 h-8" />
                  <div className="font-medium">Upload your handwritten work</div>
                  <div className="text-xs">JPG / PNG · solve on paper, then snap a photo</div>
                </button>
              ) : (
                <div className="relative">
                  <img src={imageBase64} alt="Uploaded work" className="w-full rounded-lg border border-border" />
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => setImageBase64(null)}
                  >
                    <X className="w-3 h-3 mr-1" /> Replace
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        <Button
          onClick={submit}
          disabled={submitting || (isHandwritten && !imageBase64) || (isMcq && Object.keys(responses).length < mcqQuestions.length)}
          className="w-full"
          size="lg"
        >
          {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Grading...</> : 'Submit for grading'}
        </Button>
      </CardContent>
    </Card>
  );
}

// ============== TUTOR SIDEBAR ==============
function TutorSidebar({ moduleContext, onClose }: { moduleContext?: string; onClose: () => void }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMessage = input.trim();
    setMessages([...messages, { role: 'USER', content: userMessage }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/student/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: userMessage, moduleContext }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSessionId(data.sessionId);
      setMessages((prev) => [...prev, data.message]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: 'ASSISTANT', content: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className="w-96 border-l border-border bg-card flex flex-col h-screen">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <div>
            <div className="font-display font-semibold">AI Tutor</div>
            <div className="text-xs text-muted-foreground">Socratic Mode</div>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
      </div>

      <div ref={messagesRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-sm text-muted-foreground py-8">
            Ask anything about this lesson. I'll guide you, not just give answers.
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] p-3 rounded-lg text-sm ${
                m.role === 'USER' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-secondary p-3 rounded-lg flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-3 h-3 animate-spin" /> Thinking...
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-border">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the tutor..."
            rows={2}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            className="resize-none"
          />
          <Button size="icon" onClick={send} disabled={loading || !input.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
