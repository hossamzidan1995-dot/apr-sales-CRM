'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import NotificationBell from '@/components/notification-bell';
import {
  ArrowRight,
  History,
  User,
  Phone,
  Target,
  Clock,
  Search,
  X,
  CalendarDays,
  Settings,
  MessageCircle,
  PhoneCall,
  ChevronDown,
  ChevronUp,
  Copy,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  OUTCOMES,
  SOURCES,
  formatCurrency,
  formatDuration,
} from '@/lib/data/config';

interface CallRecord {
  id: string;
  score: number;
  scoreLabel: string;
  callDuration: number;
  outcome: string;
  objection: string;
  promise: string;
  personal: string;
  followUpDate: string;
  createdAt: string;
}

interface LeadWithCalls {
  id: string;
  name: string;
  phone: string;
  source: string;
  category: string;
  job: string | null;
  createdAt: string;
  calls: CallRecord[];
}

export default function LeadsHistory() {
  const { currentUser, setCurrentScreen, isAdmin, setLeadField, setExistingLeadId, triggerNotificationRefresh } = useAppStore();
  const [leads, setLeads] = useState<LeadWithCalls[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterOutcome, setFilterOutcome] = useState('');
  const [expandedLead, setExpandedLead] = useState<string | null>(null);

  const fetchLeads = useCallback(async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/leads/history?userId=${currentUser.id}`);
      const data = await res.json();
      if (res.ok) {
        setLeads(data.leads);
      } else {
        toast.error('خطأ في جلب البيانات');
      }
    } catch {
      toast.error('خطأ في الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        !searchQuery ||
        lead.name.includes(searchQuery) ||
        lead.phone.includes(searchQuery);
      const matchesCategory = !filterCategory || lead.category === filterCategory;
      const matchesOutcome =
        !filterOutcome ||
        lead.calls.some((c) => c.outcome === filterOutcome);
      return matchesSearch && matchesCategory && matchesOutcome;
    });
  }, [leads, searchQuery, filterCategory, filterOutcome]);

  const getSourceLabel = (value: string) => {
    return SOURCES.find((s) => s.value === value)?.label || value;
  };

  const getOutcomeLabel = (value: string) => {
    return OUTCOMES.find((o) => o.value === value)?.label || value;
  };

  const totalLeads = leads.length;
  const totalCalls = leads.reduce((acc, l) => acc + l.calls.length, 0);
  const avgScore = leads.length > 0
    ? Math.round(
        leads.reduce((acc, l) => {
          const lastCall = l.calls[0];
          return acc + (lastCall?.score || 0);
        }, 0) / leads.length
      )
    : 0;

  // Handle starting a new call with an existing client
  const handleNewCall = (leadItem: LeadWithCalls) => {
    setLeadField('name', leadItem.name);
    setLeadField('phone', leadItem.phone);
    setLeadField('source', leadItem.source);
    setLeadField('category', leadItem.category);
    setLeadField('job', leadItem.job || '');
    setExistingLeadId(leadItem.id);
    triggerNotificationRefresh();
    toast.success(`جاري بدء مكالمة جديدة مع ${leadItem.name}`, {
      description: 'بيانات العميل تم تحميلها تلقائياً',
    });
    setCurrentScreen('call');
  };

  const copyPhone = (phone: string) => {
    navigator.clipboard.writeText(phone);
    toast.success('تم نسخ الرقم');
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#E24B4A';
    if (score >= 45) return '#BA7517';
    return '#185FA5';
  };

  return (
    <div className="min-h-screen" style={{ background: '#F7F6F3' }}>
      {/* Header */}
      <div
        className="sticky top-0 z-30 px-4 py-3 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#D4A843' }}>
              <History className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base">سجل العملاء</h1>
              <p className="text-[10px]" style={{ color: '#F5E6C4' }}>
                {totalLeads} عميل • {totalCalls} مكالمة
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin() && (
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 rounded-lg"
                onClick={() => setCurrentScreen('admin')}
              >
                <Settings className="w-5 h-5" />
              </Button>
            )}
            <NotificationBell />
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 rounded-lg"
              onClick={() => setCurrentScreen('lead')}
            >
              <span className="flex items-center gap-1 text-sm">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl p-3 text-center shadow-sm" style={{ background: '#F5E6C4' }}>
            <User className="w-5 h-5 mx-auto mb-1" style={{ color: '#1B3A5C' }} />
            <p className="text-xl font-bold" style={{ color: '#1B3A5C' }}>{totalLeads}</p>
            <p className="text-xs" style={{ color: '#6b7280' }}>عملاء</p>
          </div>
          <div className="rounded-xl p-3 text-center shadow-sm" style={{ background: '#f0fdf4' }}>
            <Phone className="w-5 h-5 mx-auto mb-1" style={{ color: '#0F6E56' }} />
            <p className="text-xl font-bold" style={{ color: '#0F6E56' }}>{totalCalls}</p>
            <p className="text-xs" style={{ color: '#6b7280' }}>مكالمات</p>
          </div>
          <div className="rounded-xl p-3 text-center shadow-sm" style={{ background: '#eff6ff' }}>
            <Target className="w-5 h-5 mx-auto mb-1" style={{ color: '#185FA5' }} />
            <p className="text-xl font-bold" style={{ color: '#185FA5' }}>{avgScore}%</p>
            <p className="text-xs" style={{ color: '#6b7280' }}>متوسط النتيجة</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#9ca3af' }} />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالاسم أو الرقم..."
            className="pr-10 h-11 rounded-xl border-2 focus:border-[#D4A843] transition-colors shadow-sm"
            style={{ borderColor: '#e5e2dc' }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: '#9ca3af' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="h-9 px-3 rounded-full text-xs font-medium border-2 bg-white appearance-none cursor-pointer"
            style={{ borderColor: filterCategory ? '#1B3A5C' : '#e5e2dc', color: filterCategory ? '#1B3A5C' : '#6b7280' }}
          >
            <option value="">كل الفئات</option>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <select
            value={filterOutcome}
            onChange={(e) => setFilterOutcome(e.target.value)}
            className="h-9 px-3 rounded-full text-xs font-medium border-2 bg-white appearance-none cursor-pointer"
            style={{ borderColor: filterOutcome ? '#0F6E56' : '#e5e2dc', color: filterOutcome ? '#0F6E56' : '#6b7280' }}
          >
            <option value="">كل النتائج</option>
            {OUTCOMES.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Leads List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-3 border-[#D4A843] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredLeads.length === 0 ? (
          <Card className="border-0 shadow-md">
            <CardContent className="p-8 text-center">
              <History className="w-12 h-12 mx-auto mb-3" style={{ color: '#d1d5db' }} />
              <p className="font-medium" style={{ color: '#9ca3af' }}>
                {searchQuery || filterCategory || filterOutcome
                  ? 'لا توجد نتائج'
                  : 'لا يوجد عملاء بعد'}
              </p>
              <p className="text-xs mt-1" style={{ color: '#d1d5db' }}>
                {searchQuery || filterCategory || filterOutcome
                  ? 'جرب تغيير معايير البحث'
                  : 'ابدأ بإضافة Lead جديد'}
              </p>
              {!searchQuery && !filterCategory && !filterOutcome && (
                <Button
                  onClick={() => setCurrentScreen('lead')}
                  className="mt-4 rounded-xl font-bold"
                  style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
                >
                  إضافة عميل جديد
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
            {filteredLeads.map((leadItem) => {
              const lastCall = leadItem.calls[0];
              const isExpanded = expandedLead === leadItem.id;

              return (
                <Card key={leadItem.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-sm truncate" style={{ color: '#1B3A5C' }}>
                            {leadItem.name}
                          </h3>
                          <Badge
                            className="text-[10px] font-bold px-2 py-0.5 flex-shrink-0"
                            style={{
                              background: '#F5E6C4',
                              color: '#1B3A5C',
                            }}
                          >
                            {CATEGORY_LABELS[leadItem.category] || leadItem.category}
                          </Badge>
                          {leadItem.calls.length > 1 && (
                            <Badge
                              className="text-[10px] font-bold px-2 py-0.5 flex-shrink-0"
                              style={{
                                background: '#eff6ff',
                                color: '#185FA5',
                              }}
                            >
                              {leadItem.calls.length} مكالمة
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs" style={{ color: '#6b7280' }}>
                          <span
                            className="flex items-center gap-1 cursor-pointer hover:underline"
                            onClick={() => copyPhone(leadItem.phone)}
                            title="نسخ الرقم"
                          >
                            <Phone className="w-3 h-3" />
                            <span dir="ltr">{leadItem.phone}</span>
                            <Copy className="w-2.5 h-2.5" />
                          </span>
                          <span className="flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" />
                            {new Date(leadItem.createdAt).toLocaleDateString('ar-EG')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 mr-2 flex-shrink-0">
                        <a
                          href={`tel:${leadItem.phone}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          style={{ background: '#eff6ff', color: '#185FA5' }}
                          title="اتصال"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <a
                          href={`https://wa.me/${leadItem.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          style={{ background: '#f0fdf4', color: '#0F6E56' }}
                          title="واتساب"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      </div>

                      {lastCall && (
                        <div className="text-left mr-2 flex-shrink-0">
                          <div
                            className="text-lg font-bold"
                            style={{ color: getScoreColor(lastCall.score) }}
                          >
                            {lastCall.score}%
                          </div>
                          <p className="text-[10px]" style={{ color: '#9ca3af' }}>
                            {getOutcomeLabel(lastCall.outcome)}
                          </p>
                        </div>
                      )}
                    </div>

                    {lastCall && (
                      <div className="mt-2 pt-2 border-t flex items-center gap-3 text-xs" style={{ borderColor: '#f0eeea' }}>
                        <span style={{ color: '#9ca3af' }}>
                          📞 {formatDuration(lastCall.callDuration)}
                        </span>
                        <span style={{ color: '#9ca3af' }}>
                          📌 {getSourceLabel(leadItem.source)}
                        </span>
                        {leadItem.job && (
                          <span style={{ color: '#9ca3af' }}>
                            💼 {leadItem.job}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="mt-3 pt-2 border-t flex gap-2" style={{ borderColor: '#f0eeea' }}>
                      <Button
                        size="sm"
                        onClick={() => handleNewCall(leadItem)}
                        className="flex-1 h-9 text-xs font-bold rounded-xl text-white"
                        style={{ background: 'linear-gradient(135deg, #0F6E56, #10b981)' }}
                      >
                        <span className="flex items-center gap-1">
                          <PhoneCall className="w-3.5 h-3.5" />
                          مكالمة جديدة
                        </span>
                      </Button>

                      {leadItem.calls.length > 1 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setExpandedLead(isExpanded ? null : leadItem.id)}
                          className="h-9 text-xs rounded-xl"
                          style={{ borderColor: '#e5e2dc', color: '#6b7280' }}
                        >
                          <span className="flex items-center gap-1">
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            السجل ({leadItem.calls.length})
                          </span>
                        </Button>
                      )}
                    </div>

                    {/* Expanded call history */}
                    {isExpanded && leadItem.calls.length > 1 && (
                      <div className="mt-3 space-y-2">
                        {leadItem.calls.map((callItem, idx) => (
                          <div
                            key={callItem.id}
                            className="rounded-lg p-3"
                            style={{ background: idx === 0 ? '#f0fdf4' : '#f9fafb', border: '1px solid #f0eeea' }}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold" style={{ color: '#6b7280' }}>
                                  مكالمة #{leadItem.calls.length - idx}
                                </span>
                                <Badge
                                  className="text-[10px] px-1.5 py-0"
                                  style={{
                                    background: '#F5E6C4',
                                    color: getScoreColor(callItem.score),
                                  }}
                                >
                                  {callItem.score}%
                                </Badge>
                              </div>
                              <span className="text-[10px]" style={{ color: '#9ca3af' }}>
                                {new Date(callItem.createdAt).toLocaleDateString('ar-EG')}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-[11px]" style={{ color: '#6b7280' }}>
                              <span>📋 {getOutcomeLabel(callItem.outcome)}</span>
                              <span>⏱️ {formatDuration(callItem.callDuration)}</span>
                            </div>
                            {callItem.objection && (
                              <p className="text-[11px] mt-1" style={{ color: '#E24B4A' }}>
                                🛡️ {callItem.objection}
                              </p>
                            )}
                            {callItem.followUpDate && (
                              <p className="text-[11px] mt-1" style={{ color: '#BA7517' }}>
                                📅 متابعة: {new Date(callItem.followUpDate).toLocaleDateString('ar-EG')}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="h-6" />
      </div>
    </div>
  );
}
