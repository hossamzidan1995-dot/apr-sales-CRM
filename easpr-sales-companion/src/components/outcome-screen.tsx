'use client';

import { useState, useMemo, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import NotificationBell from '@/components/notification-bell';
import {
  CheckCircle,
  Copy,
  Send,
  Save,
  PlusCircle,
  ArrowRight,
  Clock,
  Target,
  CalendarDays,
  User,
  MessageSquare,
  Phone,
  FileText,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  PRICING,
  OUTCOMES,
  formatCurrency,
  formatDuration,
  getScoreLabel,
  generateWAMessage,
} from '@/lib/data/config';

export default function OutcomeScreen() {
  const {
    currentUser,
    lead,
    call,
    setCallField,
    setCurrentScreen,
    resetAll,
    timerSeconds,
    existingLeadId,
    triggerNotificationRefresh,
  } = useAppStore();

  const [saving, setSaving] = useState(false);
  const [savedWATemplate, setSavedWATemplate] = useState('');

  const category = lead.category;
  const pricing = category ? PRICING[category] : null;

  // Fetch saved WA template on mount
  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (res.ok && data.waTemplate) {
          setSavedWATemplate(data.waTemplate);
        }
      } catch {
        // Silently fall back to default
      }
    };
    fetchTemplate();
  }, []);

  // Generate default follow-up date (2 days from now)
  const defaultFollowUpDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  }, []);

  // Auto-generate WA message using saved template or default
  const waMessage = useMemo(() => {
    if (!call.outcome) return '';
    const scoreInfo = getScoreLabel(call.score);
    const catLabel = CATEGORY_LABELS[category] || category;
    const outcomeLabel = OUTCOMES.find((o) => o.value === call.outcome)?.label || call.outcome;

    if (savedWATemplate) {
      // Use saved template with variable substitution
      return savedWATemplate
        .replace('{name}', lead.name)
        .replace('{category}', catLabel)
        .replace('{scoreLabel}', scoreInfo.label)
        .replace('{outcome}', outcomeLabel)
        .replace('{objection}', call.objection || 'لا يوجد')
        .replace('{promise}', call.promise || 'لا يوجد');
    }
    // Fall back to default generated message
    return generateWAMessage(lead.name, category, scoreInfo.label, call.outcome);
  }, [call.outcome, call.score, call.objection, call.promise, lead.name, category, savedWATemplate]);

  // Sync WA message to store when generated
  useEffect(() => {
    if (waMessage && waMessage !== call.waMessage) {
      setCallField('waMessage', waMessage);
    }
  }, [waMessage, call.waMessage, setCallField]);

  const handleSave = async (andNew: boolean = false) => {
    if (!currentUser) return;
    setSaving(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: { ...lead },
          call: { ...call, callDuration: timerSeconds },
          userId: currentUser.id,
          existingLeadId: existingLeadId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'حدث خطأ في الحفظ');
        setSaving(false);
        return;
      }

      toast.success('✅ تم حفظ البيانات بنجاح', {
        action: {
          label: 'عرض السجل',
          onClick: () => {
            resetAll();
            setCurrentScreen('history');
          },
        },
        duration: 5000,
      });

      // Trigger notification refresh so the bell updates
      triggerNotificationRefresh();

      if (andNew) {
        resetAll();
        toast.info('📋 جاهز لـ Lead جديد');
      } else {
        resetAll();
        setCurrentScreen('lead');
      }
    } catch {
      toast.error('خطأ في الاتصال بالخادم');
    } finally {
      setSaving(false);
    }
  };

  const copyMessage = () => {
    navigator.clipboard.writeText(call.waMessage);
    toast.success('تم نسخ الرسالة');
  };

  const openWhatsApp = () => {
    const phone = lead.phone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(call.waMessage)}`;
    window.open(url, '_blank');
  };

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
              {existingLeadId && (
                <Badge className="mr-2 text-[10px] px-1.5 py-0" style={{ background: '#BA7517', color: '#fff' }}>
                  متابعة
                </Badge>
              )}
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
        {/* Summary Card */}
        <Card className="border-0 shadow-md overflow-hidden">
          <div
            className="px-4 py-3 text-white text-sm font-bold flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
          >
            <FileText className="w-4 h-4" />
            ملخص المكالمة
          </div>
          <CardContent className="p-5 space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl p-3 text-center" style={{ background: '#F5E6C4' }}>
                <User className="w-5 h-5 mx-auto mb-1" style={{ color: '#1B3A5C' }} />
                <p className="text-xs" style={{ color: '#6b7280' }}>الاسم</p>
                <p className="font-bold text-sm mt-0.5" style={{ color: '#1B3A5C' }}>{lead.name}</p>
              </div>
              <div className="rounded-xl p-3 text-center" style={{ background: call.score >= 70 ? '#fef2f2' : call.score >= 45 ? '#fffbeb' : '#eff6ff' }}>
                <Target className="w-5 h-5 mx-auto mb-1" style={{ color: call.score >= 70 ? '#E24B4A' : call.score >= 45 ? '#BA7517' : '#185FA5' }} />
                <p className="text-xs" style={{ color: '#6b7280' }}>النتيجة</p>
                <p className="font-bold text-sm mt-0.5" style={{ color: call.score >= 70 ? '#E24B4A' : call.score >= 45 ? '#BA7517' : '#185FA5' }}>
                  {call.score}%
                </p>
              </div>
              <div className="rounded-xl p-3 text-center" style={{ background: '#f0fdf4' }}>
                <Clock className="w-5 h-5 mx-auto mb-1" style={{ color: '#0F6E56' }} />
                <p className="text-xs" style={{ color: '#6b7280' }}>المدة</p>
                <p className="font-bold text-sm mt-0.5" style={{ color: '#0F6E56' }}>
                  {formatDuration(timerSeconds)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Outcome Grid */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5" style={{ color: '#0F6E56' }} />
              <h2 className="font-bold text-base" style={{ color: '#1B3A5C' }}>نتيجة المكالمة</h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {OUTCOMES.map((outcome) => (
                <button
                  key={outcome.value}
                  onClick={() => setCallField('outcome', outcome.value)}
                  className="px-4 py-4 rounded-xl text-sm font-bold transition-all duration-200 border-2 text-center"
                  style={{
                    borderColor: call.outcome === outcome.value ? '#0F6E56' : '#e5e2dc',
                    background: call.outcome === outcome.value ? '#f0fdf4' : '#ffffff',
                    color: call.outcome === outcome.value ? '#0F6E56' : '#374151',
                  }}
                >
                  {outcome.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Follow-up Data */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <CalendarDays className="w-5 h-5" style={{ color: '#534AB7' }} />
              <h2 className="font-bold text-base" style={{ color: '#1B3A5C' }}>بيانات المتابعة</h2>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                تاريخ المتابعة المقترح
              </Label>
              <Input
                type="date"
                value={call.followUpDate || defaultFollowUpDate}
                onChange={(e) => setCallField('followUpDate', e.target.value)}
                className="h-11 rounded-xl border-2 focus:border-[#D4A843] transition-colors"
                style={{ borderColor: '#e5e2dc' }}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1" style={{ color: '#E24B4A' }}>
                <MessageSquare className="w-3.5 h-3.5" />
                الاعتراض الرئيسي
              </Label>
              <Input
                value={call.objection}
                onChange={(e) => setCallField('objection', e.target.value)}
                placeholder="مثال: السعر غالي، محتاج أفكر..."
                className="h-11 rounded-xl border-2 focus:border-[#D4A843] transition-colors"
                style={{ borderColor: '#e5e2dc' }}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1" style={{ color: '#BA7517' }}>
                <CheckCircle className="w-3.5 h-3.5" />
                الوعد / الالتزام
              </Label>
              <Input
                value={call.promise}
                onChange={(e) => setCallField('promise', e.target.value)}
                placeholder="مثال: هيفكر ويcallback الأسبوع الجاي..."
                className="h-11 rounded-xl border-2 focus:border-[#D4A843] transition-colors"
                style={{ borderColor: '#e5e2dc' }}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1" style={{ color: '#1B3A5C' }}>
                <User className="w-3.5 h-3.5" />
                ملاحظات شخصية
              </Label>
              <Textarea
                value={call.personal}
                onChange={(e) => setCallField('personal', e.target.value)}
                placeholder="أي ملاحظات إضافية عن العميل..."
                className="min-h-[80px] rounded-xl border-2 focus:border-[#D4A843] transition-colors resize-none"
                style={{ borderColor: '#e5e2dc' }}
              />
            </div>
          </CardContent>
        </Card>

        {/* WhatsApp Message Card */}
        {call.outcome && call.waMessage && (
          <Card className="border-0 shadow-md overflow-hidden">
            <div
              className="px-4 py-2 text-white text-sm font-bold flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg, #0F6E56, #10b981)' }}
            >
              <Phone className="w-4 h-4" />
              رسالة واتساب
              {savedWATemplate && (
                <Badge className="mr-auto text-[10px] px-2 py-0" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                  قالب مخصص
                </Badge>
              )}
            </div>
            <CardContent className="p-4 space-y-3">
              {/* Editable message */}
              <Textarea
                value={call.waMessage}
                onChange={(e) => setCallField('waMessage', e.target.value)}
                className="min-h-[150px] rounded-xl border-2 focus:border-[#0F6E56] transition-colors resize-none text-sm leading-7"
                style={{ borderColor: '#e5e2dc', background: '#f0fdf4' }}
                dir="rtl"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyMessage}
                  className="flex-1 rounded-xl h-10 font-medium"
                  style={{ borderColor: '#0F6E56', color: '#0F6E56' }}
                >
                  <span className="flex items-center gap-1">
                    <Copy className="w-4 h-4" />
                    نسخ
                  </span>
                </Button>
                <Button
                  size="sm"
                  onClick={openWhatsApp}
                  className="flex-1 rounded-xl h-10 font-bold text-white"
                  style={{ background: '#0F6E56' }}
                >
                  <span className="flex items-center gap-1">
                    <Send className="w-4 h-4" />
                    إرسال واتساب
                  </span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={() => handleSave(false)}
            disabled={saving || !call.outcome}
            className="w-full h-13 text-base font-bold rounded-xl text-white shadow-lg transition-all duration-200 disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)',
            }}
          >
            <span className="flex items-center gap-2">
              <Save className="w-5 h-5" />
              {saving ? 'جاري الحفظ...' : 'حفظ وإغلاق'}
            </span>
          </Button>

          <Button
            onClick={() => handleSave(true)}
            disabled={saving || !call.outcome}
            className="w-full h-13 text-base font-bold rounded-xl text-white shadow-lg transition-all duration-200 disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, #D4A843, #BA7517)',
            }}
          >
            <span className="flex items-center gap-2">
              <PlusCircle className="w-5 h-5" />
              {saving ? 'جاري الحفظ...' : 'حفظ + Lead جديد'}
            </span>
          </Button>
        </div>

        {/* Back button */}
        <div className="text-center pb-4">
          <Button
            variant="ghost"
            onClick={() => setCurrentScreen('call')}
            className="text-sm"
            style={{ color: '#9ca3af' }}
          >
            <span className="flex items-center gap-1">
              <ArrowRight className="w-4 h-4" />
              رجوع للمكالمة
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
