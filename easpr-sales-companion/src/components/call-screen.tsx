'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import NotificationBell from '@/components/notification-bell';
import {
  ArrowLeft,
  ArrowRight,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Target,
  ClipboardList,
  FileText,
  Shield,
  MessageSquare,
  CheckCircle,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  PRICING,
  SCORING_QUESTIONS,
  SCRIPTS as DEFAULT_SCRIPTS,
  OBJECTIONS as DEFAULT_OBJECTIONS,
  getScoreLabel,
  formatCurrency,
  formatDuration,
} from '@/lib/data/config';

type CategoryKey = 'pe-student' | 'pe-grad' | 'non-specialist';
type ScoreLevel = 'hot' | 'warm' | 'cold';

interface ScriptItem {
  title: string;
  content: string;
}

interface ObjectionItem {
  objection: string;
  response: string;
  tip: string;
}

const PHASES = [
  { key: 'opening', label: 'الافتتاح', icon: '👋' },
  { key: 'questions', label: 'الأسئلة', icon: '❓' },
  { key: 'scoring', label: 'التقييم', icon: '📊' },
  { key: 'pitch', label: 'العرض', icon: '🎯' },
  { key: 'price', label: 'السعر', icon: '💰' },
  { key: 'objections', label: 'الاعتراضات', icon: '🛡️' },
];

export default function CallScreen() {
  const {
    lead,
    call,
    setCallField,
    setCurrentScreen,
    timerSeconds,
    setTimerSeconds,
  } = useAppStore();

  const [activePhase, setActivePhase] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Custom scripts/objections from settings
  const [customScripts, setCustomScripts] = useState<Record<string, Record<string, ScriptItem[]>>>({});
  const [customObjections, setCustomObjections] = useState<Record<string, Record<string, ObjectionItem[]>>>({});

  const category = lead.category;
  const pricing = category ? PRICING[category] : null;
  const questions = category ? SCORING_QUESTIONS[category] : null;

  // Fetch custom scripts and objections from settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (res.ok) {
          if (data.scripts) setCustomScripts(data.scripts);
          if (data.objections) setCustomObjections(data.objections);
        }
      } catch {
        // Fall back to defaults
      }
    };
    fetchSettings();
  }, []);

  // Timer logic
  const startTimer = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setTimerSeconds((prev: number) => {
        const newVal = prev + 1;
        setCallField('callDuration', newVal);
        return newVal;
      });
    }, 1000);
  }, [isRunning, setTimerSeconds, setCallField]);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const resetTimer = useCallback(() => {
    pauseTimer();
    setTimerSeconds(0);
    setCallField('callDuration', 0);
  }, [pauseTimer, setTimerSeconds, setCallField]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Computed score based on current selections
  const computedScore = useMemo(() => {
    if (!questions) return { total: 0, label: '' };
    let total = 0;

    if (call.fit) {
      const fitOpt = questions.fit.find((f) => f.label === call.fit);
      if (fitOpt) total += fitOpt.points;
    }
    if (call.need) {
      const needOpt = questions.need.find((n) => n.label === call.need);
      if (needOpt) total += needOpt.points;
    }
    if (call.budget) {
      const budgetOpt = questions.budget.find((b) => b.label === call.budget);
      if (budgetOpt) total += budgetOpt.points;
    }
    if (call.timeline) {
      const timelineOpt = questions.timeline.find((t) => t.label === call.timeline);
      if (timelineOpt) total += timelineOpt.points;
    }

    const label = getScoreLabel(total);
    return { total, label: label.label };
  }, [questions, call.fit, call.need, call.budget, call.timeline]);

  const showScoreResult = computedScore.total > 0;

  const scoreInfo = getScoreLabel(computedScore.total);

  // Use custom scripts/objections if available, fall back to defaults
  const scripts: ScriptItem[] = useMemo(() => {
    const custom = customScripts[category]?.[scoreInfo.level as ScoreLevel];
    if (custom && custom.length > 0) return custom;
    return DEFAULT_SCRIPTS[category]?.[scoreInfo.level as ScoreLevel] || [];
  }, [customScripts, category, scoreInfo.level]);

  const objections: ObjectionItem[] = useMemo(() => {
    const custom = customObjections[category]?.[scoreInfo.level as ScoreLevel];
    if (custom && custom.length > 0) return custom;
    return DEFAULT_OBJECTIONS[category]?.[scoreInfo.level as ScoreLevel] || [];
  }, [customObjections, category, scoreInfo.level]);

  const allScored = call.fit !== '' && call.need !== '' && call.budget !== '' && call.timeline !== '';

  return (
    <div className="min-h-screen" style={{ background: '#F7F6F3' }}>
      {/* Sticky Price Bar */}
      <div
        className="sticky top-0 z-30 px-4 py-3 shadow-lg"
        style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
      >
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between text-white text-sm">
            <div>
              <span className="font-bold">{lead.name}</span>
              <span className="mx-2 opacity-60">|</span>
              <span className="opacity-80">{CATEGORY_LABELS[category]}</span>
            </div>
            {pricing && (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <div className="text-left">
                  <span className="font-bold" style={{ color: '#D4A843' }}>
                    {formatCurrency(pricing.early)}
                  </span>
                  <span className="text-xs opacity-60 mr-1">(Early Bird)</span>
                </div>
              </div>
            )}
            {!pricing && <NotificationBell />}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {/* Timer */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="w-5 h-5" style={{ color: '#0F6E56' }} />
                <span className="text-sm font-medium" style={{ color: '#0F6E56' }}>
                  مدة المكالمة
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-mono font-bold px-4 py-1 rounded-lg" style={{ background: '#f0eeea', color: '#1B3A5C' }}>
                  {formatDuration(timerSeconds)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={isRunning ? pauseTimer : startTimer}
                className="rounded-xl flex-1 h-10 font-medium"
                style={{
                  borderColor: isRunning ? '#E24B4A' : '#0F6E56',
                  color: isRunning ? '#E24B4A' : '#0F6E56',
                  background: isRunning ? '#fef2f2' : '#f0fdf4',
                }}
              >
                {isRunning ? (
                  <span className="flex items-center gap-1">
                    <Pause className="w-4 h-4" />
                    إيقاف
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Play className="w-4 h-4" />
                    تشغيل
                  </span>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetTimer}
                className="rounded-xl h-10"
                style={{ borderColor: '#e5e2dc', color: '#6b7280' }}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Phase Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" style={{ direction: 'rtl' }}>
          {PHASES.map((phase, idx) => (
            <button
              key={phase.key}
              onClick={() => setActivePhase(idx)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 border-2 flex-shrink-0"
              style={{
                borderColor: activePhase === idx ? '#D4A843' : '#e5e2dc',
                background: activePhase === idx ? '#F5E6C4' : '#ffffff',
                color: activePhase === idx ? '#1B3A5C' : '#6b7280',
              }}
            >
              <span>{phase.icon}</span>
              {phase.label}
            </button>
          ))}
        </div>

        {/* Scoring Section */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5" style={{ color: '#1B3A5C' }} />
              <h2 className="font-bold text-base" style={{ color: '#1B3A5C' }}>التقييم</h2>
              {allScored && (
                <Badge
                  className="mr-auto text-xs font-bold px-3 py-1"
                  style={{
                    background: scoreInfo.level === 'hot' ? '#E24B4A' : scoreInfo.level === 'warm' ? '#BA7517' : '#185FA5',
                    color: '#fff',
                  }}
                >
                  {scoreInfo.label} — {computedScore.total}%
                </Badge>
              )}
            </div>

            {questions && (
              <div className="space-y-4">
                {/* Fit */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1" style={{ color: '#534AB7' }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: '#534AB7' }} />
                    Fit — التوافق
                  </Label>
                  <div className="space-y-1.5">
                    {questions.fit.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => setCallField('fit', opt.label)}
                        className="w-full text-right px-3 py-2.5 rounded-xl text-sm transition-all duration-200 border-2 flex items-center justify-between"
                        style={{
                          borderColor: call.fit === opt.label ? '#534AB7' : '#e5e2dc',
                          background: call.fit === opt.label ? '#f0edff' : '#ffffff',
                          color: call.fit === opt.label ? '#534AB7' : '#374151',
                        }}
                      >
                        <span>{opt.label}</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{
                          background: call.fit === opt.label ? '#534AB7' : '#f0eeea',
                          color: call.fit === opt.label ? '#fff' : '#6b7280',
                        }}>
                          +{opt.points}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Need */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1" style={{ color: '#BA7517' }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: '#BA7517' }} />
                    Need — الاحتياج
                  </Label>
                  <div className="space-y-1.5">
                    {questions.need.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => setCallField('need', opt.label)}
                        className="w-full text-right px-3 py-2.5 rounded-xl text-sm transition-all duration-200 border-2 flex items-center justify-between"
                        style={{
                          borderColor: call.need === opt.label ? '#BA7517' : '#e5e2dc',
                          background: call.need === opt.label ? '#fef7ee' : '#ffffff',
                          color: call.need === opt.label ? '#BA7517' : '#374151',
                        }}
                      >
                        <span>{opt.label}</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{
                          background: call.need === opt.label ? '#BA7517' : '#f0eeea',
                          color: call.need === opt.label ? '#fff' : '#6b7280',
                        }}>
                          +{opt.points}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Budget */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1" style={{ color: '#0F6E56' }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: '#0F6E56' }} />
                    Budget — الميزانية
                  </Label>
                  <div className="space-y-1.5">
                    {questions.budget.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => setCallField('budget', opt.label)}
                        className="w-full text-right px-3 py-2.5 rounded-xl text-sm transition-all duration-200 border-2 flex items-center justify-between"
                        style={{
                          borderColor: call.budget === opt.label ? '#0F6E56' : '#e5e2dc',
                          background: call.budget === opt.label ? '#f0fdf4' : '#ffffff',
                          color: call.budget === opt.label ? '#0F6E56' : '#374151',
                        }}
                      >
                        <span>{opt.label}</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{
                          background: call.budget === opt.label ? '#0F6E56' : '#f0eeea',
                          color: call.budget === opt.label ? '#fff' : '#6b7280',
                        }}>
                          +{opt.points}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timeline */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1" style={{ color: '#185FA5' }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: '#185FA5' }} />
                    Timeline — الوقت
                  </Label>
                  <div className="space-y-1.5">
                    {questions.timeline.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => setCallField('timeline', opt.label)}
                        className="w-full text-right px-3 py-2.5 rounded-xl text-sm transition-all duration-200 border-2 flex items-center justify-between"
                        style={{
                          borderColor: call.timeline === opt.label ? '#185FA5' : '#e5e2dc',
                          background: call.timeline === opt.label ? '#eff6ff' : '#ffffff',
                          color: call.timeline === opt.label ? '#185FA5' : '#374151',
                        }}
                      >
                        <span>{opt.label}</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{
                          background: call.timeline === opt.label ? '#185FA5' : '#f0eeea',
                          color: call.timeline === opt.label ? '#fff' : '#6b7280',
                        }}>
                          +{opt.points}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Score Bar */}
            {showScoreResult && (
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium" style={{ color: '#1B3A5C' }}>النتيجة الإجمالية</span>
                  <span className="font-bold text-lg">{computedScore.total}%</span>
                </div>
                <div className="w-full h-4 rounded-full overflow-hidden" style={{ background: '#f0eeea' }}>
                  <div
                    className="h-full rounded-full score-bar-animated transition-all duration-500"
                    style={{
                      width: `${computedScore.total}%`,
                      background: scoreInfo.level === 'hot'
                        ? 'linear-gradient(90deg, #E24B4A, #f87171)'
                        : scoreInfo.level === 'warm'
                        ? 'linear-gradient(90deg, #BA7517, #f59e0b)'
                        : 'linear-gradient(90deg, #185FA5, #60a5fa)',
                    }}
                  />
                </div>
                <div className="flex justify-between text-xs" style={{ color: '#9ca3af' }}>
                  <span>Cold ❄️</span>
                  <span>Warm ☀️</span>
                  <span>Hot 🔥</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Scripts Accordion */}
        {showScoreResult && scripts.length > 0 && (
          <Card className="border-0 shadow-md overflow-hidden">
            <div
              className="px-4 py-2 text-white text-sm font-bold flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg, #D4A843, #BA7517)' }}
            >
              <ClipboardList className="w-4 h-4" />
              السكربتات المقترحة ({scoreInfo.label})
            </div>
            <CardContent className="p-0">
              <Accordion type="single" collapsible className="w-full">
                {scripts.map((scriptItem, idx) => (
                  <AccordionItem key={idx} value={`script-${idx}`} className="border-b last:border-b-0" style={{ borderColor: '#f0eeea' }}>
                    <AccordionTrigger className="px-4 py-3 text-sm font-medium hover:no-underline" style={{ color: '#BA7517' }}>
                      <span className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        {scriptItem.title || `سكريبت ${idx + 1}`}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <div className="rounded-xl p-3" style={{ background: '#fffbf0' }}>
                        <p className="text-sm leading-7" style={{ color: '#374151' }}>
                          {scriptItem.content}
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        )}

        {/* Objections Accordion */}
        {showScoreResult && objections.length > 0 && (
          <Card className="border-0 shadow-md overflow-hidden">
            <div
              className="px-4 py-2 text-white text-sm font-bold flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg, #E24B4A, #f87171)' }}
            >
              <Shield className="w-4 h-4" />
              الاعتراضات المحتملة ({scoreInfo.label})
            </div>
            <CardContent className="p-0">
              <Accordion type="single" collapsible className="w-full">
                {objections.map((obj, idx) => (
                  <AccordionItem key={idx} value={`obj-${idx}`} className="border-b last:border-b-0" style={{ borderColor: '#f0eeea' }}>
                    <AccordionTrigger className="px-4 py-3 text-sm font-medium hover:no-underline" style={{ color: '#E24B4A' }}>
                      <span className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        {obj.objection}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 space-y-3">
                      <div className="rounded-xl p-3" style={{ background: '#f0fdf4' }}>
                        <p className="text-xs font-bold mb-1" style={{ color: '#0F6E56' }}>💡 الرد:</p>
                        <p className="text-sm leading-7" style={{ color: '#374151' }}>
                          {obj.response}
                        </p>
                      </div>
                      <p className="text-xs px-3 py-1.5 rounded-lg" style={{ background: '#fffbeb', color: '#BA7517' }}>
                        📝 {obj.tip}
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        )}

        {/* End Call Button */}
        <Button
          onClick={() => {
            pauseTimer();
            setCallField('score', computedScore.total);
            setCallField('scoreLabel', computedScore.label);
            setCurrentScreen('outcome');
          }}
          className="w-full h-14 text-base font-bold rounded-xl text-white shadow-lg transition-all duration-200"
          style={{
            background: 'linear-gradient(135deg, #E24B4A, #f87171)',
          }}
        >
          <span className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            إنهاء المكالمة
            <ArrowLeft className="w-5 h-5" />
          </span>
        </Button>

        {/* Back button */}
        <div className="text-center">
          <Button
            variant="ghost"
            onClick={() => setCurrentScreen('lead')}
            className="text-sm"
            style={{ color: '#9ca3af' }}
          >
            <span className="flex items-center gap-1">
              <ArrowRight className="w-4 h-4" />
              رجوع لبيانات Lead
            </span>
          </Button>
        </div>

        <div className="h-6" />
      </div>
    </div>
  );
}
