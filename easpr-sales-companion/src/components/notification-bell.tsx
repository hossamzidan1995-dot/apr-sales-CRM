'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { Bell, Phone, X, Clock, AlertTriangle, ChevronLeft, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface NotificationItem {
  callId: string;
  leadId: string;
  leadName: string;
  leadPhone: string;
  leadCategory: string;
  followUpDate: string;
  outcome: string;
  objection: string;
  promise: string;
  daysUntil: number;
  isOverdue: boolean;
}

export default function NotificationBell() {
  const { currentUser, notificationCount, setNotificationCount, setCurrentScreen, notificationRefreshKey } = useAppStore();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/notifications?userId=${currentUser.id}`);
      const data = await res.json();
      if (res.ok) {
        const notifs = data.notifications || [];
        setNotifications(notifs);
        setNotificationCount(notifs.length);
      }
    } catch {
      // Silent fail for polling
    } finally {
      setLoading(false);
    }
  }, [currentUser, setNotificationCount]);

  // Initial fetch + polling every 30 seconds
  useEffect(() => {
    const poll = () => { fetchNotifications(); };
    poll();
    intervalRef.current = setInterval(poll, 30000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchNotifications]);

  // Re-fetch when refreshKey changes (triggered after saving)
  useEffect(() => {
    if (notificationRefreshKey > 0) {
      fetchNotifications();
    }
  }, [notificationRefreshKey, fetchNotifications]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Show browser notification when new follow-ups appear
  useEffect(() => {
    if (notifications.length > 0 && 'Notification' in window && Notification.permission === 'granted') {
      const overdue = notifications.filter((n) => n.isOverdue);
      if (overdue.length > 0) {
        new Notification('🔔 متابعات متأخرة', {
          body: `لديك ${overdue.length} متابعة متأخرة تحتاج اهتمامك`,
        });
      }
    }
  }, [notifications.length]);

  const handleDismiss = async (callId: string) => {
    try {
      const res = await fetch(`/api/notifications/${callId}/dismiss`, { method: 'PUT' });
      if (res.ok) {
        setNotifications((prev) => prev.filter((n) => n.callId !== callId));
        setNotificationCount((prev) => Math.max(0, prev - 1));
        toast.success('تم تجاهل الإشعار');
      }
    } catch {
      toast.error('خطأ في تجاهل الإشعار');
    }
  };

  const openWhatsApp = (phone: string, name: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const message = `مرحباً ${name}،\n\nأكلمك من EASPR Academy بخصوص المتابعة. هل يناسبك وقت نتكلم؟`;
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ar-EG', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const getDaysLabel = (daysUntil: number, isOverdue: boolean) => {
    if (isOverdue) {
      return (
        <span className="text-xs font-bold" style={{ color: '#E24B4A' }}>
          متأخر! (بعد {Math.abs(daysUntil)} يوم)
        </span>
      );
    }
    if (daysUntil === 0) return <span className="text-xs font-bold" style={{ color: '#0F6E56' }}>اليوم</span>;
    if (daysUntil === 1) return <span className="text-xs font-bold" style={{ color: '#BA7517' }}>بكرة</span>;
    return <span className="text-xs" style={{ color: '#6b7280' }}>بعد {daysUntil} أيام</span>;
  };

  if (!currentUser) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="icon"
        className="text-white hover:bg-white/20 rounded-lg relative"
        onClick={() => {
          if (!open) fetchNotifications();
          setOpen(!open);
        }}
      >
        <Bell className="w-5 h-5" />
        {notificationCount > 0 && (
          <span
            className="absolute -top-1 -left-1 w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center animate-bounce"
            style={{ background: '#E24B4A' }}
          >
            {notificationCount > 9 ? '9+' : notificationCount}
          </span>
        )}
      </Button>

      {open && (
        <div
          className="absolute top-full mt-2 left-0 w-80 max-h-[420px] overflow-hidden rounded-2xl shadow-2xl border z-50"
          style={{
            background: '#ffffff',
            borderColor: '#e5e2dc',
          }}
        >
          {/* Header */}
          <div
            className="px-4 py-3 flex items-center justify-between"
            style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
          >
            <div className="flex items-center gap-2 text-white">
              <Bell className="w-4 h-4" />
              <span className="font-bold text-sm">المتابعات القادمة</span>
              {notificationCount > 0 && (
                <Badge
                  className="text-[10px] px-2 py-0"
                  style={{ background: '#E24B4A', color: '#fff' }}
                >
                  {notificationCount}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => { fetchNotifications(); }}
                className="text-white/70 hover:text-white p-1"
                title="تحديث"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="text-white/70 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-[340px] overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="py-8 text-center">
                <Clock className="w-8 h-8 mx-auto mb-2" style={{ color: '#d1d5db' }} />
                <p className="text-sm" style={{ color: '#9ca3af' }}>لا توجد متابعات قادمة</p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: '#f0eeea' }}>
                {notifications.map((notif) => (
                  <div key={notif.callId} className="p-3 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <p className="font-bold text-sm" style={{ color: '#1B3A5C' }}>
                          {notif.leadName}
                        </p>
                        <p className="text-[11px]" style={{ color: '#9ca3af' }} dir="ltr">
                          {notif.leadPhone}
                        </p>
                      </div>
                      {notif.isOverdue && (
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: '#E24B4A' }} />
                      )}
                    </div>

                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-3 h-3" style={{ color: '#9ca3af' }} />
                      <span className="text-xs" style={{ color: '#6b7280' }}>
                        {formatDate(notif.followUpDate)}
                      </span>
                      <span className="mx-1" style={{ color: '#e5e2dc' }}>|</span>
                      {getDaysLabel(notif.daysUntil, notif.isOverdue)}
                    </div>

                    {notif.objection && (
                      <p className="text-[11px] mb-2 px-2 py-1 rounded-lg" style={{ background: '#fef2f2', color: '#E24B4A' }}>
                        🛡️ {notif.objection}
                      </p>
                    )}

                    {notif.promise && (
                      <p className="text-[11px] mb-2 px-2 py-1 rounded-lg" style={{ background: '#fffbeb', color: '#BA7517' }}>
                        ✅ {notif.promise}
                      </p>
                    )}

                    <div className="flex gap-2 mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 h-8 text-[11px] rounded-lg"
                        style={{ borderColor: '#0F6E56', color: '#0F6E56' }}
                        onClick={() => openWhatsApp(notif.leadPhone, notif.leadName)}
                      >
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          اتصال
                        </span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-[11px] rounded-lg"
                        style={{ color: '#9ca3af' }}
                        onClick={() => handleDismiss(notif.callId)}
                      >
                        تجاهل
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="px-4 py-2 border-t cursor-pointer hover:bg-gray-50 transition-colors"
            style={{ borderColor: '#f0eeea' }}
            onClick={() => {
              setOpen(false);
              setCurrentScreen('history');
            }}
          >
            <span className="text-xs font-medium flex items-center justify-center gap-1" style={{ color: '#185FA5' }}>
              عرض سجل العملاء
              <ChevronLeft className="w-3 h-3" />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
