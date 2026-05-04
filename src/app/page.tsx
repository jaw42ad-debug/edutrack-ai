'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, BrainCircuit, Eye, FileCheck, Shield, Sparkles, Users } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">EduTrack AI</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link href="/register">
              <Button>Get started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-6 py-20 md:py-32 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              AI-powered personalized learning
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-6">
              Education built for <span className="italic text-accent">one</span>.
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg leading-relaxed">
              EduTrack AI learns how each student learns. From handwritten math grading to compliance reporting for authorities — every layer of education, automated, personalized, and auditable.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Start free trial <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">
                  Demo login
                </Button>
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                Lehrplan 21 ready
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                GDPR compliant
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                Immutable audit log
              </div>
            </div>
          </div>

          <div className="relative animate-fade-in">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent rounded-2xl blur-3xl" />
            <div className="relative bg-card border border-border rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-muted-foreground">Pedagogical Baseline</span>
                <span className="text-xs px-2 py-0.5 rounded bg-accent/10 text-accent">Live</span>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Visual Learning', value: 75 },
                  { label: 'Auditory', value: 45 },
                  { label: 'Kinesthetic', value: 80 },
                  { label: 'Deep Focus', value: 65 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-foreground">{item.label}</span>
                      <span className="font-mono text-muted-foreground">{item.value}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all duration-1000"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-secondary/30 py-20">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              The full education stack
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From the first onboarding question to the final compliance report — every step is intelligent, personalized, and tamper-proof.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: BrainCircuit,
                title: 'AI Calibration Matrix',
                description: 'A short onboarding maps each student\'s learning style, focus pattern, frustration handling, and motivation type. Every lesson adapts.',
              },
              {
                icon: Eye,
                title: 'Vision AI Grading',
                description: 'Students solve problems on paper, snap a photo, upload. AI reads each step, finds the exact error, and assigns a Swiss-scale grade.',
              },
              {
                icon: Sparkles,
                title: 'Socratic AI Tutor',
                description: 'A 24/7 tutor that doesn\'t give answers — it asks the right question. Adapts hint depth based on profile.',
              },
              {
                icon: Users,
                title: 'Three-Tier Portals',
                description: 'Separate experiences for students, parents, and education authorities — same data, role-appropriate views.',
              },
              {
                icon: FileCheck,
                title: 'Curriculum Mapping',
                description: 'Every minute of learning maps to Lehrplan 21 competencies. Authorities see exactly what was covered.',
              },
              {
                icon: Shield,
                title: 'Immutable Audit Log',
                description: 'Cryptographically chained activity log. Tampering breaks the chain. Authorities verify integrity in one click.',
              },
            ].map((feat) => (
              <div key={feat.title} className="bg-card border border-border rounded-xl p-6 hover:border-accent/40 transition-all">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent mb-4">
                  <feat.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-2">{feat.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-20 max-w-4xl text-center">
        <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
          Ready when you are.
        </h2>
        <p className="text-muted-foreground mb-8 text-lg">
          Spin up a demo account and explore every portal.
        </p>
        <Link href="/login">
          <Button size="lg" className="gap-2">
            Try the demo <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </section>

      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          © 2026 EduTrack AI · Built for personalized education
        </div>
      </footer>
    </div>
  );
}
