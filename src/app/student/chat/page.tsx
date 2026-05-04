'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/lib/utils';
import { Loader2, Plus, Send, Sparkles } from 'lucide-react';

export default function ChatPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/student/chat').then((r) => r.json()).then(setSessions);
  }, []);

  useEffect(() => {
    if (currentSessionId) {
      fetch(`/api/student/chat?sessionId=${currentSessionId}`)
        .then((r) => r.json())
        .then((data) => setMessages(data.messages || []));
    } else {
      setMessages([]);
    }
  }, [currentSessionId]);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setMessages([...messages, { role: 'USER', content: userMsg, createdAt: new Date() }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/student/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: currentSessionId, message: userMsg }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (!currentSessionId) {
        setCurrentSessionId(data.sessionId);
        fetch('/api/student/chat').then((r) => r.json()).then(setSessions);
      }
      setMessages((prev) => [...prev, data.message]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: 'ASSISTANT', content: `Error: ${e.message}`, createdAt: new Date() }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen">
      {/* Sessions sidebar */}
      <div className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-3 border-b border-border">
          <Button onClick={() => setCurrentSessionId(null)} className="w-full gap-2" size="sm">
            <Plus className="w-4 h-4" /> New chat
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => setCurrentSessionId(s.id)}
              className={`w-full text-left p-2 rounded-md text-sm transition-colors ${
                currentSessionId === s.id ? 'bg-accent/10 text-accent' : 'hover:bg-secondary'
              }`}
            >
              <div className="truncate font-medium">{s.title}</div>
              <div className="text-xs text-muted-foreground truncate">{formatDateTime(s.updatedAt)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          <span className="font-display font-semibold">AI Tutor</span>
        </div>

        <div ref={messagesRef} className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-accent" />
                </div>
                <h2 className="font-display text-2xl font-bold">How can I help you learn today?</h2>
                <p className="text-muted-foreground mt-2">Ask about any subject. I adapt to your style.</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] p-4 rounded-lg ${
                    m.role === 'USER' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                  }`}
                >
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-secondary p-4 rounded-lg flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" /> Thinking...
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <div className="max-w-3xl mx-auto flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your studies..."
              rows={2}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              className="resize-none"
            />
            <Button size="icon" onClick={send} disabled={loading || !input.trim()} className="self-end h-10">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
