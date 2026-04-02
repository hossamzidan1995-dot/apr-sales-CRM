'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Phone, User, Lock, Eye, EyeOff } from 'lucide-react';

export default function LoginScreen() {
  const { setCurrentUser, setCurrentScreen } = useAppStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'حدث خطأ');
        setLoading(false);
        return;
      }

      setCurrentUser(data.user);
      setCurrentScreen('lead');
    } catch {
      setError('خطأ في الاتصال بالخادم');
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #1B3A5C 0%, #2A5A8C 50%, #1B3A5C 100%)',
      }}
    >
      {/* Decorative circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #D4A843, transparent)' }}
        />
        <div
          className="absolute bottom-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, #D4A843, transparent)' }}
        />
      </div>

      <Card className="w-full max-w-md relative z-10 border-0 shadow-2xl">
        <CardHeader className="text-center pb-2 pt-8 px-8">
          {/* Logo */}
          <div className="mx-auto mb-4 flex items-center justify-center w-20 h-20 rounded-2xl shadow-lg" style={{ background: 'linear-gradient(135deg, #D4A843, #F5E6C4)' }}>
            <Phone className="w-10 h-10 text-white" />
          </div>

          <h1 className="text-3xl font-bold" style={{ color: '#1B3A5C' }}>
            EASPR
          </h1>
          <p className="text-sm font-medium mt-1" style={{ color: '#D4A843' }}>
            Sales Companion v2.1
          </p>
          <p className="text-xs mt-1" style={{ color: '#6b7280' }}>
            أداة إدارة العملاء والمكالمات
          </p>
        </CardHeader>

        <CardContent className="px-8 pb-8">
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div
                className="rounded-lg p-3 text-sm text-white text-center"
                style={{ background: '#E24B4A' }}
              >
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                اسم المستخدم
              </Label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#9ca3af' }} />
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="أدخل اسم المستخدم"
                  className="pr-10 h-12 rounded-xl border-2 text-base focus:border-[#D4A843] transition-colors"
                  style={{ borderColor: '#e5e2dc' }}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium" style={{ color: '#1B3A5C' }}>
                كلمة المرور
              </Label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#9ca3af' }} />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  className="pr-10 pl-10 h-12 rounded-xl border-2 text-base focus:border-[#D4A843] transition-colors"
                  style={{ borderColor: '#e5e2dc' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: '#9ca3af' }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading || !username || !password}
              className="w-full h-12 text-base font-semibold rounded-xl text-white transition-all duration-200 hover:shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #1B3A5C, #2A5A8C)',
              }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري تسجيل الدخول...
                </span>
              ) : (
                'تسجيل الدخول'
              )}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t text-center" style={{ borderColor: '#e5e2dc' }}>
            <p className="text-xs" style={{ color: '#9ca3af' }}>
              ACE-CES Corrective Exercise Specialist
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
