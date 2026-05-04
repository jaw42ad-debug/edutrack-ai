'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Key, Loader2, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [visionModel, setVisionModel] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const data = await fetch('/api/admin/settings').then((r) => r.json());
    setSettings(data);
    const modelSetting = data.find((s: any) => s.key === 'OPENAI_MODEL');
    const visionSetting = data.find((s: any) => s.key === 'OPENAI_VISION_MODEL');
    if (modelSetting) setModel(modelSetting.value);
    if (visionSetting) setVisionModel(visionSetting.value);
  }

  async function saveSetting(key: string, value: string, description?: string) {
    setSaving(true);
    setSaved(false);
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value, description }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    await loadSettings();
  }

  async function deleteSetting(key: string) {
    if (!confirm(`Delete ${key}?`)) return;
    await fetch(`/api/admin/settings?key=${key}`, { method: 'DELETE' });
    await loadSettings();
  }

  async function testConnection() {
    setTesting(true);
    setTestResult(null);
    const res = await fetch('/api/admin/test-openai', { method: 'POST' });
    const data = await res.json();
    setTestResult(data);
    setTesting(false);
  }

  const openaiKey = settings.find((s) => s.key === 'OPENAI_API_KEY');

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground mt-2">Configure API keys and integrations.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" /> OpenAI API Key
          </CardTitle>
          <CardDescription>
            Required for AI tutoring, vision grading, and learning profile calibration. Stored encrypted.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {openaiKey?.rawValueExists && (
            <div className="flex items-center justify-between p-3 rounded-md bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm">Current key: <span className="font-mono">{openaiKey.value}</span></span>
              </div>
              <Button size="sm" variant="ghost" onClick={() => deleteSetting('OPENAI_API_KEY')}>
                <Trash2 className="w-3 h-3 mr-1" /> Remove
              </Button>
            </div>
          )}

          <div>
            <Label htmlFor="apiKey">{openaiKey?.rawValueExists ? 'Replace' : 'Set'} API key</Label>
            <Input
              id="apiKey"
              type="password"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="mt-1 font-mono"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Get your key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener" className="text-accent hover:underline">platform.openai.com/api-keys</a>
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => {
                if (!apiKey.trim()) return;
                saveSetting('OPENAI_API_KEY', apiKey, 'OpenAI API key for AI features').then(() => setApiKey(''));
              }}
              disabled={saving || !apiKey.trim()}
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save key
            </Button>
            {openaiKey?.rawValueExists && (
              <Button variant="outline" onClick={testConnection} disabled={testing}>
                {testing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Test connection
              </Button>
            )}
          </div>

          {saved && (
            <div className="flex items-center gap-2 text-emerald-700 text-sm">
              <CheckCircle2 className="w-4 h-4" /> Saved successfully
            </div>
          )}

          {testResult && (
            <div className={`p-3 rounded-md text-sm ${
              testResult.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              <div className="flex items-center gap-2">
                {testResult.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {testResult.message}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Model Configuration</CardTitle>
          <CardDescription>Choose which OpenAI models to use.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="model">Chat / Tutor model</Label>
            <Input
              id="model"
              placeholder="gpt-4o (default)"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              onBlur={() => model && saveSetting('OPENAI_MODEL', model)}
              className="mt-1 font-mono"
            />
            <p className="text-xs text-muted-foreground mt-1">e.g. gpt-4o, gpt-4o-mini, gpt-4-turbo</p>
          </div>
          <div>
            <Label htmlFor="visionModel">Vision grading model</Label>
            <Input
              id="visionModel"
              placeholder="gpt-4o (default)"
              value={visionModel}
              onChange={(e) => setVisionModel(e.target.value)}
              onBlur={() => visionModel && saveSetting('OPENAI_VISION_MODEL', visionModel)}
              className="mt-1 font-mono"
            />
            <p className="text-xs text-muted-foreground mt-1">Must support vision (e.g. gpt-4o)</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Settings</CardTitle>
        </CardHeader>
        <CardContent>
          {settings.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-8">No settings configured</div>
          ) : (
            <div className="space-y-2">
              {settings.map((s) => (
                <div key={s.key} className="flex items-center justify-between p-3 rounded-md border border-border">
                  <div>
                    <div className="font-mono text-sm">{s.key}</div>
                    {s.description && <div className="text-xs text-muted-foreground">{s.description}</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    {s.isSecret && <Badge variant="secondary" className="text-[10px]">Encrypted</Badge>}
                    <span className="font-mono text-xs text-muted-foreground">
                      {s.isSecret ? s.value : (s.value || '—')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
