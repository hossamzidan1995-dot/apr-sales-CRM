-- ============================================
-- EASPR Sales Companion - Supabase Database Setup
-- ============================================
-- شغّل هذا الكود في SQL Editor في Supabase Dashboard
-- https://supabase.com/dashboard → مشروعك → SQL Editor
-- ============================================

-- 1. جدول المستخدمين
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  role TEXT DEFAULT 'agent',
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- 2. جدول الإعدادات (سكربتات، رسائل، قوالب)
CREATE TABLE IF NOT EXISTS "Setting" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  type TEXT DEFAULT 'text',
  "updatedAt" TIMESTAMPTZ DEFAULT now()
);

-- 3. جدول العملاء (Leads)
CREATE TABLE IF NOT EXISTS "Lead" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  source TEXT NOT NULL,
  category TEXT NOT NULL,
  job TEXT,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- 4. جدول المكالمات (Calls)
CREATE TABLE IF NOT EXISTS "Call" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "leadId" TEXT NOT NULL REFERENCES "Lead"(id) ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "User"(id),
  score INTEGER DEFAULT 0,
  "scoreLabel" TEXT DEFAULT '',
  fit TEXT DEFAULT '',
  need TEXT DEFAULT '',
  budget TEXT DEFAULT '',
  timeline TEXT DEFAULT '',
  "callDuration" INTEGER DEFAULT 0,
  outcome TEXT DEFAULT '',
  objection TEXT DEFAULT '',
  promise TEXT DEFAULT '',
  personal TEXT DEFAULT '',
  "followUpDate" TEXT DEFAULT '',
  "waMessage" TEXT DEFAULT '',
  dismissed BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 5. إضافة مستخدمين افتراضيين
-- ============================================
INSERT INTO "User" (username, password, "displayName", role) VALUES
  ('admin', 'admin', 'Dr. Hosam', 'admin'),
  ('ahmed', '1234', 'أحمد محمد', 'agent')
ON CONFLICT (username) DO NOTHING;

-- ============================================
-- 6. (اختياري) إضافة فهرس لتسريع البحث
-- ============================================
CREATE INDEX IF NOT EXISTS idx_leads_userId ON "Lead"("userId");
CREATE INDEX IF NOT EXISTS idx_leads_phone ON "Lead"(phone);
CREATE INDEX IF NOT EXISTS idx_calls_leadId ON "Call"("leadId");
CREATE INDEX IF NOT EXISTS idx_calls_userId ON "Call"("userId");
CREATE INDEX IF NOT EXISTS idx_calls_followUp ON "Call"("followUpDate");

-- ============================================
-- تم! 🎉
-- الآن يمكنك تشغيل المشروع بـ: bun run dev
-- ============================================
