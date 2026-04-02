'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  ArrowRight,
  Users,
  FileText,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Bell,
  Shield,
  ChevronLeft,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { CATEGORY_LABELS, SCRIPTS, OBJECTIONS } from '@/lib/data/config';
import NotificationBell from '@/components/notification-bell';

// Types
interface UserItem {
  id: string;
  username: string;
  displayName: string;
  role: string;
  createdAt: string;
}

interface ScriptItem {
  title: string;
  content: string;
}

interface ObjectionItem {
  objection: string;
  response: string;
  tip: string;
}

type CategoryKey = 'pe-student' | 'pe-grad' | 'non-specialist';
type ScoreLevel = 'hot' | 'warm' | 'cold';
const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: 'pe-student', label: 'طالب تربية' },
  { key: 'pe-grad', label: 'خريج تربية' },
  { key: 'non-specialist', label: 'خارج المجال' },
];
const SCORE_LEVELS: { key: ScoreLevel; label: string; color: string }[] = [
  { key: 'hot', label: 'Hot 🔥', color: '#E24B4A' },
  { key: 'warm', label: 'Warm ☀️', color: '#BA7517' },
  { key: 'cold', label: 'Cold ❄️', color: '#185FA5' },
];

type TabKey = 'users' | 'scripts' | 'messages';

export default function AdminPanel() {
  const { currentUser, setCurrentScreen, previousScreen } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabKey>('users');

  // Users state
  const [users, setUsers] = useState<UserItem[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);

  // User dialog state
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [userForm, setUserForm] = useState({ username: '', password: '', displayName: '', role: 'agent' });

  // Scripts state
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('pe-student');
  const [selectedLevel, setSelectedLevel] = useState<ScoreLevel>('hot');
  const [currentScripts, setCurrentScripts] = useState<ScriptItem[]>([]);
  const [currentObjections, setCurrentObjections] = useState<ObjectionItem[]>([]);
  const [scriptLoading, setScriptLoading] = useState(true);
  const [scriptsData, setScriptsData] = useState<Record<string, Record<string, ScriptItem[]>>>({});
  const [objectionsData, setObjectionsData] = useState<Record<string, Record<string, ObjectionItem[]>>>({});

  // WA Template state
  const [waTemplate, setWaTemplate] = useState('');
  const [waLoading, setWaLoading] = useState(true);

  // =================== USERS ===================

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch(`/api/users?role=admin`);
      const data = await res.json();
      if (res.ok) setUsers(data.users || []);
    } catch {
      toast.error('خطأ في جلب المستخدمين');
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openAddUser = () => {
    setEditingUser(null);
    setUserForm({ username: '', password: '', displayName: '', role: 'agent' });
    setUserDialogOpen(true);
  };

  const openEditUser = (user: UserItem) => {
    setEditingUser(user);
    setUserForm({ username: user.username, password: '', displayName: user.displayName, role: user.role });
    setUserDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!editingUser && (!userForm.username || !userForm.password || !userForm.displayName)) {
      toast.error('جميع الحقول مطلوبة');
      return;
    }
    if (editingUser && !userForm.displayName) {
      toast.error('اسم العرض مطلوب');
      return;
    }

    try {
      if (editingUser) {
        const body: Record<string, string> = { displayName: userForm.displayName, role: userForm.role };
        if (userForm.password) body.password = userForm.password;
        const res = await fetch(`/api/users/${editingUser.id}?role=admin`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          const data = await res.json();
          toast.error(data.error || 'خطأ في التحديث');
          return;
        }
        toast.success('تم تحديث المستخدم');
      } else {
        const res = await fetch('/api/users?role=admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userForm),
        });
        if (!res.ok) {
          const data = await res.json();
          toast.error(data.error || 'خطأ في الإضافة');
          return;
        }
        toast.success('تم إضافة المستخدم');
      }
      setUserDialogOpen(false);
      fetchUsers();
    } catch {
      toast.error('خطأ في الاتصال بالخادم');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}?role=admin&currentUserId=${currentUser?.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'خطأ في الحذف');
        return;
      }
      toast.success('تم حذف المستخدم');
      fetchUsers();
    } catch {
      toast.error('خطأ في الاتصال بالخادم');
    }
  };

  // =================== SCRIPTS ===================

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (res.ok) {
        setScriptsData(data.scripts || {});
        setObjectionsData(data.objections || {});
        setWaTemplate(data.waTemplate || '');
        // Load initial script
        const scriptItems = data.scripts?.[selectedCategory]?.[selectedLevel] || SCRIPTS[selectedCategory]?.[selectedLevel] || [];
        setCurrentScripts(scriptItems);
        const objs = data.objections?.[selectedCategory]?.[selectedLevel] || OBJECTIONS[selectedCategory]?.[selectedLevel] || [];
        setCurrentObjections(objs);
      }
    } catch {
      // Fallback
      setCurrentScripts(SCRIPTS[selectedCategory]?.[selectedLevel] || []);
      setCurrentObjections(OBJECTIONS[selectedCategory]?.[selectedLevel] || []);
    } finally {
      setScriptLoading(false);
      setWaLoading(false);
    }
  }, [selectedCategory, selectedLevel]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // When category/level changes, update current displayed data
  useEffect(() => {
    const scriptItems = scriptsData[selectedCategory]?.[selectedLevel] || SCRIPTS[selectedCategory]?.[selectedLevel] || [];
    setCurrentScripts(JSON.parse(JSON.stringify(scriptItems)));
    const objs = objectionsData[selectedCategory]?.[selectedLevel] || OBJECTIONS[selectedCategory]?.[selectedLevel] || [];
    setCurrentObjections(JSON.parse(JSON.stringify(objs)));
  }, [selectedCategory, selectedLevel, scriptsData, objectionsData]);

  const saveScripts = async () => {
    const key = `script_${selectedCategory}_${selectedLevel}`;
    const label = `سكريبتات ${CATEGORY_LABELS[selectedCategory]} - ${selectedLevel}`;
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: JSON.stringify(currentScripts), label, type: 'json' }),
      });
      if (res.ok) {
        toast.success('تم حفظ السكربتات');
        setScriptsData((prev) => ({
          ...prev,
          [selectedCategory]: {
            ...prev[selectedCategory],
            [selectedLevel]: currentScripts,
          },
        }));
      }
    } catch {
      toast.error('خطأ في الحفظ');
    }
  };

  const addScript = () => {
    setCurrentScripts((prev) => [...prev, { title: '', content: '' }]);
  };

  const removeScript = (idx: number) => {
    setCurrentScripts((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateScript = (idx: number, field: keyof ScriptItem, value: string) => {
    setCurrentScripts((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const saveObjections = async () => {
    const key = `objections_${selectedCategory}_${selectedLevel}`;
    const label = `اعتراضات ${CATEGORY_LABELS[selectedCategory]} - ${selectedLevel}`;
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: JSON.stringify(currentObjections), label, type: 'json' }),
      });
      if (res.ok) {
        toast.success('تم حفظ الاعتراضات');
        setObjectionsData((prev) => ({
          ...prev,
          [selectedCategory]: {
            ...prev[selectedCategory],
            [selectedLevel]: currentObjections,
          },
        }));
      }
    } catch {
      toast.error('خطأ في الحفظ');
    }
  };

  const addObjection = () => {
    setCurrentObjections((prev) => [...prev, { objection: '', response: '', tip: '' }]);
  };

  const removeObjection = (idx: number) => {
    setCurrentObjections((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateObjection = (idx: number, field: keyof ObjectionItem, value: string) => {
    setCurrentObjections((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const resetToDefault = () => {
    const defaultScripts = SCRIPTS[selectedCategory]?.[selectedLevel] || [];
    const defaultObjs = OBJECTIONS[selectedCategory]?.[selectedLevel] || [];
    setCurrentScripts(JSON.parse(JSON.stringify(defaultScripts)));
    setCurrentObjections(JSON.parse(JSON.stringify(defaultObjs)));
    toast.info('تم إعادة تعيين للقيم الافتراضية');
  };

  // =================== WA TEMPLATE ===================

  const saveWATemplate = async () => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: 'wa_template',
          value: waTemplate,
          label: 'قالب رسالة واتساب',
          type: 'text',
        }),
      });
      if (res.ok) toast.success('تم حفظ القالب');
    } catch {
      toast.error('خطأ في الحفظ');
    }
  };

  const previewWAMessage = (template: string) => {
    return template
      .replace('{name}', 'أحمد محمد')
      .replace('{category}', 'طالب تربية')
      .replace('{scoreLabel}', 'Hot 🔥')
      .replace('{outcome}', 'حجز مباشر')
      .replace('{objection}', 'السعر غالي')
      .replace('{promise}', 'هفكر وأرد عليكم');
  };

  const goBack = () => {
    setCurrentScreen(previousScreen || 'lead');
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'users', label: 'إدارة المستخدمين', icon: <Users className="w-4 h-4" /> },
    { key: 'scripts', label: 'السكربتات والرسائل', icon: <FileText className="w-4 h-4" /> },
    { key: 'messages', label: 'الرسائل التلقائية', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  if (!currentUser) return null;

  return (
    <div className="min-h-screen" style={{ background: '#F7F6F3' }}>
      {/* Header */}
      <div
        className="sticky top-0 z-30 px-4 py-3 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
      >
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#D4A843' }}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base">لوحة الإدارة</h1>
              <p className="text-xs" style={{ color: '#F5E6C4' }}>{currentUser.displayName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-lg"
              onClick={goBack}
            >
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {/* Tab Navigation */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 border-2 flex-shrink-0"
              style={{
                borderColor: activeTab === tab.key ? '#1B3A5C' : '#e5e2dc',
                background: activeTab === tab.key ? '#1B3A5C' : '#ffffff',
                color: activeTab === tab.key ? '#ffffff' : '#6b7280',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: User Management */}
        {activeTab === 'users' && (
          <Card className="border-0 shadow-md">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" style={{ color: '#1B3A5C' }} />
                  <h2 className="font-bold text-base" style={{ color: '#1B3A5C' }}>المستخدمون</h2>
                  <Badge className="text-xs" style={{ background: '#F5E6C4', color: '#1B3A5C' }}>
                    {users.length}
                  </Badge>
                </div>
                <Button
                  onClick={openAddUser}
                  className="h-9 text-sm font-bold rounded-xl text-white"
                  style={{ background: 'linear-gradient(135deg, #0F6E56, #148c6e)' }}
                >
                  <span className="flex items-center gap-1">
                    <Plus className="w-4 h-4" />
                    إضافة مستخدم
                  </span>
                </Button>
              </div>

              {usersLoading ? (
                <div className="flex justify-center py-8">
                  <div className="w-6 h-6 border-3 border-[#D4A843] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3 rounded-xl border-2 transition-colors"
                      style={{
                        borderColor: '#f0eeea',
                        background: '#ffffff',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                          style={{
                            background: user.role === 'admin'
                              ? 'linear-gradient(135deg, #D4A843, #BA7517)'
                              : 'linear-gradient(135deg, #185FA5, #3b82f6)',
                          }}
                        >
                          {user.displayName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-sm" style={{ color: '#1B3A5C' }}>
                            {user.displayName}
                          </p>
                          <p className="text-xs" style={{ color: '#9ca3af' }}>
                            @{user.username}
                          </p>
                        </div>
                        <Badge
                          className="text-[10px] font-bold px-2 py-0.5"
                          style={{
                            background: user.role === 'admin' ? '#F5E6C4' : '#eff6ff',
                            color: user.role === 'admin' ? '#BA7517' : '#185FA5',
                          }}
                        >
                          {user.role === 'admin' ? 'مدير' : 'وكيل'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg"
                          style={{ color: '#185FA5' }}
                          onClick={() => openEditUser(user)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        {user.role !== 'admin' && user.id !== currentUser.id && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-lg"
                                style={{ color: '#E24B4A' }}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-2xl" dir="rtl">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-right">حذف المستخدم</AlertDialogTitle>
                                <AlertDialogDescription className="text-right">
                                  هل أنت متأكد من حذف المستخدم &quot;{user.displayName}&quot؛؟ لا يمكن التراجع عن هذا الإجراء.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="flex-row-reverse gap-2">
                                <AlertDialogAction
                                  className="rounded-xl font-bold"
                                  style={{ background: '#E24B4A' }}
                                  onClick={() => handleDeleteUser(user.id)}
                                >
                                  حذف
                                </AlertDialogAction>
                                <AlertDialogCancel className="rounded-xl">إلغاء</AlertDialogCancel>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* TAB 2: Scripts & Messages Editor */}
        {activeTab === 'scripts' && (
          <div className="space-y-4">
            {/* Category Selector */}
            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <Label className="text-sm font-bold block mb-3" style={{ color: '#1B3A5C' }}>
                  الفئة
                </Label>
                <div className="flex gap-2 flex-wrap">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      onClick={() => setSelectedCategory(cat.key)}
                      className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border-2"
                      style={{
                        borderColor: selectedCategory === cat.key ? '#1B3A5C' : '#e5e2dc',
                        background: selectedCategory === cat.key ? '#1B3A5C' : '#ffffff',
                        color: selectedCategory === cat.key ? '#ffffff' : '#6b7280',
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Score Level Selector */}
            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <Label className="text-sm font-bold block mb-3" style={{ color: '#1B3A5C' }}>
                  مستوى التقييم
                </Label>
                <div className="flex gap-2">
                  {SCORE_LEVELS.map((level) => (
                    <button
                      key={level.key}
                      onClick={() => setSelectedLevel(level.key)}
                      className="px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 border-2"
                      style={{
                        borderColor: selectedLevel === level.key ? level.color : '#e5e2dc',
                        background: selectedLevel === level.key ? level.color : '#ffffff',
                        color: selectedLevel === level.key ? '#ffffff' : '#6b7280',
                      }}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Script Editor */}
            <Card className="border-0 shadow-md overflow-hidden">
              <div
                className="px-4 py-2 text-white text-sm font-bold flex items-center justify-between"
                style={{ background: 'linear-gradient(135deg, #D4A843, #BA7517)' }}
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  السكربتات المقترحة
                </span>
                <Badge className="text-[10px]" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                  {currentScripts.length}
                </Badge>
              </div>
              <CardContent className="p-4 space-y-4">
                {scriptLoading ? (
                  <div className="flex justify-center py-4">
                    <div className="w-6 h-6 border-3 border-[#D4A843] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <>
                    {currentScripts.map((scriptItem, idx) => (
                      <div key={idx} className="rounded-xl p-4 space-y-3" style={{ background: '#fffbf0', border: '2px solid #f0eeea' }}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold" style={{ color: '#BA7517' }}>
                            سكريبت #{idx + 1}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-lg"
                            style={{ color: '#BA7517' }}
                            onClick={() => removeScript(idx)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs" style={{ color: '#6b7280' }}>عنوان السكريبت</Label>
                          <Input
                            value={scriptItem.title}
                            onChange={(e) => updateScript(idx, 'title', e.target.value)}
                            className="h-9 rounded-lg text-sm"
                            style={{ borderColor: '#e5e2dc' }}
                            dir="rtl"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs" style={{ color: '#6b7280' }}>نص السكريبت</Label>
                          <Textarea
                            value={scriptItem.content}
                            onChange={(e) => updateScript(idx, 'content', e.target.value)}
                            className="min-h-[100px] rounded-lg text-sm resize-none"
                            style={{ borderColor: '#e5e2dc' }}
                            dir="rtl"
                          />
                        </div>
                      </div>
                    ))}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={addScript}
                        className="flex-1 h-10 text-sm font-medium rounded-xl"
                        style={{ borderColor: '#BA7517', color: '#BA7517' }}
                      >
                        <span className="flex items-center gap-1">
                          <Plus className="w-4 h-4" />
                          إضافة سكريبت
                        </span>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={resetToDefault}
                        className="h-10 text-sm font-medium rounded-xl"
                        style={{ borderColor: '#9ca3af', color: '#6b7280' }}
                      >
                        إعادة تعيين
                      </Button>
                      <Button
                        onClick={saveScripts}
                        className="flex-1 h-10 text-sm font-bold rounded-xl text-white"
                        style={{ background: 'linear-gradient(135deg, #D4A843, #BA7517)' }}
                      >
                        <span className="flex items-center gap-1">
                          <Save className="w-4 h-4" />
                          حفظ السكربتات
                        </span>
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Objections Editor */}
            <Card className="border-0 shadow-md overflow-hidden">
              <div
                className="px-4 py-2 text-white text-sm font-bold flex items-center justify-between"
                style={{ background: 'linear-gradient(135deg, #E24B4A, #f87171)' }}
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  الاعتراضات والردود
                </span>
                <Badge className="text-[10px]" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                  {currentObjections.length}
                </Badge>
              </div>
              <CardContent className="p-4 space-y-4">
                {scriptLoading ? (
                  <div className="flex justify-center py-4">
                    <div className="w-6 h-6 border-3 border-[#E24B4A] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <>
                    {currentObjections.map((obj, idx) => (
                      <div key={idx} className="rounded-xl p-4 space-y-3" style={{ background: '#f9fafb', border: '2px solid #f0eeea' }}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold" style={{ color: '#E24B4A' }}>
                            اعتراض #{idx + 1}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-lg"
                            style={{ color: '#E24B4A' }}
                            onClick={() => removeObjection(idx)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs" style={{ color: '#6b7280' }}>نص الاعتراض</Label>
                          <Input
                            value={obj.objection}
                            onChange={(e) => updateObjection(idx, 'objection', e.target.value)}
                            className="h-9 rounded-lg text-sm"
                            style={{ borderColor: '#e5e2dc' }}
                            dir="rtl"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs" style={{ color: '#6b7280' }}>الرد</Label>
                          <Textarea
                            value={obj.response}
                            onChange={(e) => updateObjection(idx, 'response', e.target.value)}
                            className="min-h-[60px] rounded-lg text-sm resize-none"
                            style={{ borderColor: '#e5e2dc' }}
                            dir="rtl"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs" style={{ color: '#6b7280' }}>نصيحة</Label>
                          <Input
                            value={obj.tip}
                            onChange={(e) => updateObjection(idx, 'tip', e.target.value)}
                            className="h-9 rounded-lg text-sm"
                            style={{ borderColor: '#e5e2dc' }}
                            dir="rtl"
                          />
                        </div>
                      </div>
                    ))}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={addObjection}
                        className="flex-1 h-10 text-sm font-medium rounded-xl"
                        style={{ borderColor: '#E24B4A', color: '#E24B4A' }}
                      >
                        <span className="flex items-center gap-1">
                          <Plus className="w-4 h-4" />
                          إضافة اعتراض
                        </span>
                      </Button>
                      <Button
                        onClick={saveObjections}
                        className="flex-1 h-10 text-sm font-bold rounded-xl text-white"
                        style={{ background: 'linear-gradient(135deg, #E24B4A, #f87171)' }}
                      >
                        <span className="flex items-center gap-1">
                          <Save className="w-4 h-4" />
                          حفظ الاعتراضات
                        </span>
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 3: Auto Messages / WA Template */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <Card className="border-0 shadow-md overflow-hidden">
              <div
                className="px-4 py-2 text-white text-sm font-bold flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #0F6E56, #10b981)' }}
              >
                <MessageSquare className="w-4 h-4" />
                قالب رسالة واتساب
              </div>
              <CardContent className="p-4 space-y-4">
                {/* Placeholders Guide */}
                <div className="rounded-xl p-3" style={{ background: '#f0fdf4', border: '2px solid #bbf7d0' }}>
                  <p className="text-xs font-bold mb-2" style={{ color: '#0F6E56' }}>📌 المتغيرات المتاحة:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: '{name}', desc: 'اسم العميل' },
                      { key: '{category}', desc: 'الفئة' },
                      { key: '{scoreLabel}', desc: 'التقييم' },
                      { key: '{outcome}', desc: 'النتيجة' },
                      { key: '{objection}', desc: 'الاعتراض' },
                      { key: '{promise}', desc: 'الوعد' },
                    ].map((p) => (
                      <span key={p.key} className="text-xs px-2 py-1 rounded-lg font-mono" style={{ background: '#dcfce7', color: '#166534' }}>
                        {p.key} — {p.desc}
                      </span>
                    ))}
                  </div>
                </div>

                {waLoading ? (
                  <div className="flex justify-center py-4">
                    <div className="w-6 h-6 border-3 border-[#0F6E56] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <>
                    <Textarea
                      value={waTemplate}
                      onChange={(e) => setWaTemplate(e.target.value)}
                      className="min-h-[200px] rounded-xl border-2 focus:border-[#0F6E56] transition-colors resize-none text-sm leading-7"
                      style={{ borderColor: '#e5e2dc' }}
                      dir="rtl"
                      placeholder={`مرحباً {name}،\n\nشكراً لوقتك اليوم...\n\nالفئة: {category}\nالتقييم: {scoreLabel}\nالنتيجة: {outcome}`}
                    />

                    <Button
                      onClick={saveWATemplate}
                      className="w-full h-10 text-sm font-bold rounded-xl text-white"
                      style={{ background: 'linear-gradient(135deg, #0F6E56, #10b981)' }}
                    >
                      <span className="flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        حفظ القالب
                      </span>
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Preview */}
            <Card className="border-0 shadow-md overflow-hidden">
              <div
                className="px-4 py-2 text-white text-sm font-bold flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
              >
                <Eye className="w-4 h-4" />
                معاينة الرسالة
              </div>
              <CardContent className="p-4">
                <div className="rounded-xl p-4 text-sm leading-7 whitespace-pre-line" style={{ background: '#f0fdf4', color: '#374151' }}>
                  {waTemplate ? previewWAMessage(waTemplate) : 'أدخل قالب الرسالة أولاً...'}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* User Dialog */}
      <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
        <DialogContent className="rounded-2xl max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right" style={{ color: '#1B3A5C' }}>
              {editingUser ? 'تعديل مستخدم' : 'إضافة مستخدم جديد'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>اسم المستخدم</Label>
              <Input
                value={userForm.username}
                onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                className="h-11 rounded-xl"
                style={{ borderColor: '#e5e2dc' }}
                disabled={!!editingUser}
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                {editingUser ? 'كلمة المرور (اتركها فارغة لعدم التغيير)' : 'كلمة المرور'}
              </Label>
              <Input
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                className="h-11 rounded-xl"
                style={{ borderColor: '#e5e2dc' }}
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>اسم العرض</Label>
              <Input
                value={userForm.displayName}
                onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
                className="h-11 rounded-xl"
                style={{ borderColor: '#e5e2dc' }}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>الدور</Label>
              <div className="flex gap-2">
                {[
                  { value: 'agent', label: 'وكيل', color: '#185FA5' },
                  { value: 'admin', label: 'مدير', color: '#D4A843' },
                ].map((role) => (
                  <button
                    key={role.value}
                    onClick={() => setUserForm({ ...userForm, role: role.value })}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 border-2"
                    style={{
                      borderColor: userForm.role === role.value ? role.color : '#e5e2dc',
                      background: userForm.role === role.value ? role.color : '#ffffff',
                      color: userForm.role === role.value ? '#ffffff' : '#6b7280',
                    }}
                  >
                    {role.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="flex-row-reverse gap-2 mt-4">
            <Button
              onClick={handleSaveUser}
              className="flex-1 h-11 font-bold rounded-xl text-white"
              style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)' }}
            >
              {editingUser ? 'حفظ التعديلات' : 'إضافة'}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" className="flex-1 h-11 rounded-xl">
                إلغاء
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
