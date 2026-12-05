'use client';

import { useState } from 'react';
import {
  Lock,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  Check,
  Sliders,
  ShieldCheck,
  Bot,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useJarvis } from '@/lib/jarvis-provider';

const PROVIDERS = [
  { id: 'openai', name: 'OpenAI' },
  { id: 'gemini', name: 'Google Gemini' },
  { id: 'groq', name: 'Groq' },
] as const;

const MODELS = [
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai', tier: 'free' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', tier: 'paid' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'gemini', tier: 'free' },
  { id: 'gemini-2.0-pro', name: 'Gemini 2.0 Pro', provider: 'gemini', tier: 'paid' },
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant', provider: 'groq', tier: 'free' },
  { id: 'llama-3.1-70b-versatile', name: 'Llama 3.1 70B Versatile', provider: 'groq', tier: 'paid' },
] as const;

export function SettingsPanel() {
  const {
    theme,
    setTheme,
    defaultProvider,
    setDefaultProvider,
    defaultModel,
    setDefaultModel,
    verifyPassword,
    isPasswordVerified,
    logout,
  } = useJarvis();
  const [password, setPassword] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [autoPickThreshold, setAutoPickThreshold] = useState(90);
  const [minSampleSize, setMinSampleSize] = useState([5]);
  const [sessionTimeout, setSessionTimeout] = useState(30);

  const providerModels = MODELS.filter((m) => m.provider === defaultProvider);
  const selectedModel = providerModels.find((m) => m.id === defaultModel);
  const isPaidModel = selectedModel?.tier === 'paid';

  const handleVerifyPassword = async () => {
    if (!password.trim()) {
      toast.error('Please enter password');
      return;
    }

    setIsVerifying(true);
    try {
      const isValid = await verifyPassword(password);
      if (isValid) {
        toast.success('Password verified for this session!');
      } else {
        toast.error('Incorrect password');
      }
    } catch (error: any) {
      toast.error(error.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
      setPassword('');
    }
  };

  const handleResetSettings = () => {
    setDefaultProvider('openai');
    setDefaultModel('gpt-3.5-turbo');
    setAutoPickThreshold(90);
    setMinSampleSize([5]);
    setSessionTimeout(30);
    setTheme('system');
    toast.success('Settings reset to defaults');
  };

  const handleExport = () => {
    toast.info('Export feature coming in Phase 3 of the roadmap');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground/90">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Configure your JARVIS experience
        </p>
      </div>

      {/* Password Verification */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-foreground/90">Security</h3>
        </div>
        {isPasswordVerified ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-3">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 rounded-full bg-emerald-500/20 p-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  Session unlocked
                </p>
                <p className="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-200/70">
                  Your password is verified. Protected actions are available.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={logout}
              className="w-full border-emerald-500/30 bg-background/50 hover:bg-emerald-500/10"
            >
              <Lock className="mr-2 h-3.5 w-3.5" />
              Lock session
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleVerifyPassword()}
              className="glass-panel-hover"
            />
            <Button
              onClick={handleVerifyPassword}
              disabled={isVerifying}
              className="w-full ai-primary"
              size="sm"
            >
              {isVerifying ? (
                <>
                  <Lock className="h-4 w-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 mr-2" />
                  Verify Password
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground">
              Required for: editing knowledge base
            </p>
          </div>
        )}
      </div>

      {/* AI Provider & Model */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-foreground/90">AI Provider & Model</h3>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Provider</Label>
            <Select value={defaultProvider} onValueChange={setDefaultProvider}>
              <SelectTrigger className="w-full glass-panel-hover">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="w-full glass-panel">
                {PROVIDERS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-xs">Model</Label>
            <Select value={defaultModel} onValueChange={setDefaultModel}>
              <SelectTrigger className="w-full glass-panel-hover">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="w-full glass-panel">
                <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">Free</div>
                {providerModels.filter((m) => m.tier === 'free').map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
                <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">Paid</div>
                {providerModels.filter((m) => m.tier === 'paid').map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    <div className="flex items-center justify-between">
                      {m.name}
                      <Badge variant="secondary" className="text-xs">
                        {m.tier}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isPaidModel && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              ⚠️ Paid model — password required on first use
            </p>
          )}
        </div>
      </div>

      {/* Appearance */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-foreground/90">Appearance</h3>
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="dark-mode" className="text-sm">
            Dark mode
          </Label>
          <Switch
            id="dark-mode"
            checked={theme === 'dark'}
            onCheckedChange={(checked: boolean) =>
              setTheme(checked ? 'dark' : 'light')
            }
          />
        </div>
      </div>

      {/* Advanced Preferences */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-foreground/90">
            Branching Preferences
          </h3>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Auto-pick threshold</Label>
            <span className="text-xs font-mono">{autoPickThreshold}%</span>
          </div>
          <Slider
            value={[autoPickThreshold]}
            onValueChange={(value: number[]) => setAutoPickThreshold(value[0] ?? 90)}
            min={70}
            max={95}
            step={5}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Min sample size</Label>
            <span className="text-xs font-mono">{minSampleSize[0]}</span>
          </div>
          <Slider
            value={minSampleSize}
            onValueChange={(value: number[]) => setMinSampleSize(value)}
            min={3}
            max={10}
            step={1}
            className="w-full"
          />
        </div>
      </div>

      {/* Session */}
      <div className="space-y-2">
        <Label className="text-xs">Session timeout (minutes)</Label>
        <Input
          type="number"
          min={5}
          max={120}
          value={sessionTimeout}
          onChange={(e) => setSessionTimeout(parseInt(e.target.value) || 30)}
          className="glass-panel-hover"
        />
      </div>

      {/* Actions */}
      <div className="border-t pt-4 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="glass-panel-hover"
          >
            <Download className="h-3.5 w-3.5 mr-1" /> Export
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.info('Import coming soon')}
            className="glass-panel-hover"
          >
            <Upload className="h-3.5 w-3.5 mr-1" /> Import
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleResetSettings}
          className="w-full text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset to defaults
        </Button>
      </div>
    </div>
  );
}
