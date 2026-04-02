'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { SOURCES, CATEGORY_LABELS, PRICING, formatCurrency } from '@/lib/data/config';
import NotificationBell from '@/components/notification-bell';
import {
  User,
  Phone,
  Tag,
  ArrowLeft,
  History,
  LogOut,
  Briefcase,
  TrendingDown,
  Users,
  Settings,
  Search,
} from 'lucide-react';

export default function LeadIntake() {
  const {
    currentUser,
    logout,
    lead,
    setLeadField,
    setCurrentScreen,
    isAdmin,
  } = useAppStore();

  const [leadsCount, setLeadsCount] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ id: string; name: string; phone: string; category: string }[]>([]);
  const [searching, setSearching] = useState(false);

  const category = lead.category;
  const pricing = category ? PRICING[category] : null;

  const canStartCall =
    lead.name.trim() !== '' &&
    lead.phone.trim() !== '' &&
    lead.source !== '' &&
    lead.category !== '';

  // Fetch leads count
  const fetchLeadsCount = useCallback(async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/leads/history?userId=${currentUser.id}`);
      const data = await res.json();
      if (res.ok) {
        setLeadsCount(data.leads?.length || 0);
      }
    } catch {
      // Silent
    }
  }, [currentUser]);

  useEffect(() => {
    fetchLeadsCount();
  }, [fetchLeadsCount]);

  // Search for existing clients
  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (!currentUser || query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/leads/history?userId=${currentUser.id}`);
      const data = await res.json();
      if (res.ok) {
        const results = (data.leads || [])
          .filter((l: { name: string; phone: string }) =>
            l.name.includes(query) || l.phone.includes(query)
          )
          .map((l: { id: string; name: string; phone: string; category: string }) => ({
            id: l.id,
            name: l.name,
            phone: l.phone,
            category: l.category,
          }))
          .slice(0, 5);
        setSearchResults(results);
      }
    } catch {
      // Silent
    } finally {
      setSearching(false);
    }
  }, [currentUser]);

  const selectExistingClient = (client: { id: string; name: string; phone: string; category: string; source: string }) => {
    setLeadField('name', client.name);
    setLeadField('phone', client.phone);
    setLeadField('category', client.category);
    useAppStore.getState().setExistingLeadId(client.id);
    useAppStore.getState().triggerNotificationRefresh();
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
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
              <Tag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base">إضافة Lead</h1>
              <p className="text-xs" style={{ color: '#F5E6C4' }}>
                مرحباً {currentUser?.displayName}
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
              className="text-white hover:bg-white/20 rounded-lg relative"
              onClick={() => setCurrentScreen('history')}
            >
              <span className="relative">
                <History className="w-5 h-5" />
                {leadsCount > 0 && (
                  <span
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-white text-[9px] font-bold flex items-center justify-center"
                    style={{ background: '#D4A843' }}
                  >
                    {leadsCount > 9 ? '9+' : leadsCount}
                  </span>
                )}
              </span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-lg"
              onClick={logout}
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Quick Search for Existing Client */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="w-full flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4" style={{ color: '#185FA5' }} />
                <span className="text-sm font-medium" style={{ color: '#185FA5' }}>
                  عميل مسجل؟ ابحث هنا
                </span>
              </div>
              {leadsCount > 0 && (
                <Badge className="text-[10px]" style={{ background: '#eff6ff', color: '#185FA5' }}>
                  {leadsCount} عميل مسجل
                </Badge>
              )}
            </button>

            {showSearch && (
              <div className="mt-3 space-y-3">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#9ca3af' }} />
                  <Input
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="اكتب اسم أو رقم التليفون..."
                    className="pr-10 h-10 rounded-xl border-2"
                    style={{ borderColor: '#e5e2dc' }}
                    autoFocus
                  />
                </div>

                {searching && (
                  <div className="flex justify-center py-2">
                    <div className="w-5 h-5 border-2 border-[#185FA5] border-t-transparent rounded-full animate-spin" />
                  </div>
                )}

                {!searching && searchResults.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                    <p className="text-xs font-medium" style={{ color: '#6b7280' }}>
                      تم العثور على {searchResults.length} نتيجة:
                    </p>
                    {searchResults.map((client) => (
                      <button
                        key={client.id}
                        onClick={() => selectExistingClient(client as any)}
                        className="w-full text-right p-3 rounded-xl border-2 transition-all hover:shadow-sm"
                        style={{
                          borderColor: '#e5e2dc',
                          background: '#f9fafb',
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-sm" style={{ color: '#1B3A5C' }}>{client.name}</p>
                            <p className="text-xs" style={{ color: '#9ca3af' }} dir="ltr">{client.phone}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="text-[10px]" style={{ background: '#F5E6C4', color: '#1B3A5C' }}>
                              {CATEGORY_LABELS[client.category] || client.category}
                            </Badge>
                            <span className="text-[10px] font-medium" style={{ color: '#0F6E56' }}>
                              اختيار ←
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {!searching && searchQuery.length >= 2 && searchResults.length === 0 && (
                  <p className="text-xs text-center py-2" style={{ color: '#9ca3af' }}>
                    لم يتم العثور على نتائج — يمكنك إضافة عميل جديد أدناه
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Personal Info */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5" style={{ color: '#1B3A5C' }} />
              <h2 className="font-bold text-base" style={{ color: '#1B3A5C' }}>بيانات العميل</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                  اسم العميل
                </Label>
                <Input
                  value={lead.name}
                  onChange={(e) => setLeadField('name', e.target.value)}
                  placeholder="أدخل اسم العميل"
                  className="h-11 rounded-xl border-2 focus:border-[#D4A843] transition-colors"
                  style={{ borderColor: '#e5e2dc' }}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                  رقم التليفون
                </Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#9ca3af' }} />
                  <Input
                    type="tel"
                    value={lead.phone}
                    onChange={(e) => setLeadField('phone', e.target.value)}
                    placeholder="01xxxxxxxxx"
                    className="pr-10 h-11 rounded-xl border-2 focus:border-[#D4A843] transition-colors"
                    style={{ borderColor: '#e5e2dc' }}
                    dir="ltr"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Source Selection */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Tag className="w-5 h-5" style={{ color: '#1B3A5C' }} />
              <h2 className="font-bold text-base" style={{ color: '#1B3A5C' }}>مصدر Lead</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {SOURCES.map((source) => (
                <button
                  key={source.value}
                  onClick={() => setLeadField('source', source.value)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border-2"
                  style={{
                    borderColor: lead.source === source.value ? '#D4A843' : '#e5e2dc',
                    background: lead.source === source.value ? '#F5E6C4' : '#ffffff',
                    color: lead.source === source.value ? '#1B3A5C' : '#6b7280',
                  }}
                >
                  {source.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Category Selection */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5" style={{ color: '#1B3A5C' }} />
              <h2 className="font-bold text-base" style={{ color: '#1B3A5C' }}>الفئة</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setLeadField('category', value)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border-2"
                  style={{
                    borderColor: lead.category === value ? '#1B3A5C' : '#e5e2dc',
                    background: lead.category === value ? '#1B3A5C' : '#ffffff',
                    color: lead.category === value ? '#ffffff' : '#6b7280',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Job field for non-specialist */}
            {lead.category === 'non-specialist' && (
              <div className="mt-4 space-y-2">
                <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5" />
                    الوظيفة الحالية
                  </span>
                </Label>
                <Input
                  value={lead.job}
                  onChange={(e) => setLeadField('job', e.target.value)}
                  placeholder="مثال: مدرب yoga، معلم، طبيب..."
                  className="h-11 rounded-xl border-2 focus:border-[#D4A843] transition-colors"
                  style={{ borderColor: '#e5e2dc' }}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pricing Card */}
        {pricing && (
          <Card
            className="border-0 shadow-md overflow-hidden"
            style={{ border: '2px solid #D4A843' }}
          >
            <div
              className="p-4 text-white font-bold text-center text-base"
              style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
            >
              💰 عرض الأسعار — {CATEGORY_LABELS[category]}
            </div>
            <CardContent className="p-5 space-y-3">
              {/* Full price */}
              <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#e5e2dc' }}>
                <span className="text-sm" style={{ color: '#6b7280' }}>السعر الكامل</span>
                <span className="font-bold text-base line-through" style={{ color: '#9ca3af' }}>
                  {formatCurrency(pricing.full)}
                </span>
              </div>

              {/* Early bird */}
              <div
                className="rounded-xl p-3"
                style={{ background: 'linear-gradient(135deg, #F5E6C4, #fff8eb)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm" style={{ color: '#1B3A5C' }}>
                    🌟 Early Bird
                  </span>
                  <span className="font-bold text-xl" style={{ color: '#BA7517' }}>
                    {formatCurrency(pricing.early)}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingDown className="w-3.5 h-3.5" style={{ color: '#0F6E56' }} />
                  <span className="text-xs font-medium" style={{ color: '#0F6E56' }}>
                    وفّر {pricing.discount}% ({formatCurrency(pricing.full - pricing.early)})
                  </span>
                </div>
              </div>

              {/* Group price */}
              <div className="flex items-center justify-between py-2 px-3 rounded-xl" style={{ background: '#f0eeea' }}>
                <span className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                  👥 سعر المجموعة
                </span>
                <span className="font-bold text-base" style={{ color: '#1B3A5C' }}>
                  {formatCurrency(pricing.group)}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Start Call Button */}
        <Button
          onClick={() => setCurrentScreen('call')}
          disabled={!canStartCall}
          className="w-full h-14 text-base font-bold rounded-xl text-white shadow-lg transition-all duration-200 disabled:opacity-50"
          style={{
            background: canStartCall
              ? 'linear-gradient(135deg, #0F6E56, #148c6e)'
              : '#9ca3af',
          }}
        >
          <span className="flex items-center gap-2">
            ابدأ المكالمة
            <ArrowLeft className="w-5 h-5" />
          </span>
        </Button>

        {/* Data save note */}
        <p className="text-center text-xs" style={{ color: '#9ca3af' }}>
          💾 سيتم حفظ البيانات تلقائياً بعد إنهاء المكالمة في قاعدة البيانات
        </p>

        <div className="h-6" />
      </div>
    </div>
  );
}
