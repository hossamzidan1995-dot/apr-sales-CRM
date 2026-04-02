# EASPR Sales Companion v2.1

> أداة إدارة المبيعات والمكالمات لأكاديمية EASPR
> ACE-CES Corrective Exercise Specialist Program

---

## 📋 نظرة عامة

تطبيق ويب متكامل لإدارة عملية البيع من بداية التواصل مع العميل حتى إنهاء المكالمة والمتابعة. يدعم:

- ✅ تسجيل دخول متعدد المستخدمين (مدير + وكلاء)
- ✅ إضافة بيانات العملاء (الاسم، الرقم، المصدر، الفئة)
- ✅ تقييم العملاء على 4 محاور (Fit / Need / Budget / Timeline)
- ✅ تصنيف تلقائي (Hot 🔥 / Warm ☀️ / Cold ❄️)
- ✅ سكربتات مبيعات مقترحة لكل فئة ومستوى تقييم
- ✅ اعتراضات وردود مقترحة
- ✅ رسائل واتساب تلقائية بعد المكالمة
- ✅ إشعارات متابعات مع تحقق تلقائي
- ✅ سجل كامل للعملاء والمكالمات
- ✅ لوحة إدارة (مستخدمين + سكربتات + رسائل)
- ✅ تصميم عربي RTL متجاوب مع الموبايل

---

## 🛠️ المتطلبات الأساسية

قبل البدء، تأكد من تثبيت البرامج التالية على جهازك:

| البرنامج | الإصدار | رابط التحميل |
|----------|---------|-------------|
| **Node.js** | 18 أو أحدث | https://nodejs.org |
| **Bun** (أو npm) | أي إصدار | `npm install -g bun` |
| **VS Code** (محرر أكواد) | أي إصدار | https://code.visualstudio.com |

---

## 📦 خطوات التثبيت والتشغيل

### الخطوة 1: فك ضغط المشروع

بعد تحميل الملف، فك ضغطه في أي مجلد على جهازك.

### الخطوة 2: فتح المشروع

1. افتح محرر **VS Code**
2. اختر `File` ← `Open Folder`
3. اختر مجلد المشروع

### الخطوة 3: تثبيت المكتبات

افتح **Terminal** في VS Code (الاختصار: `Ctrl + `` `) واكتب:

```bash
bun install
```

> أو إذا تستخدم npm: `npm install`

> ⏳ هذه الخطوة قد تستغرق 2-5 دقائق حسب سرعة الإنترنت

### الخطوة 4: إعداد قاعدة البيانات (Supabase)

المشروع يستخدم **Supabase** كقاعدة بيانات سحابية (مجانية):

1. اذهب إلى https://supabase.com وأنشئ حساب مجاني
2. أنشئ مشروع جديد
3. من **Project Settings** ← **API** خذ:
   - `Project URL`
   - `anon public key`
4. أنشئ ملف `.env` في جذر المشروع واكتب فيه:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

5. من **SQL Editor** في Supabase، شغّل هذا الكود لإنشاء الجداول:

```sql
-- جدول المستخدمين
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  role TEXT DEFAULT 'agent',
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- جدول الإعدادات
CREATE TABLE IF NOT EXISTS "Setting" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  type TEXT DEFAULT 'text',
  "updatedAt" TIMESTAMPTZ DEFAULT now()
);

-- جدول العملاء
CREATE TABLE IF NOT EXISTS "Lead" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  source TEXT NOT NULL,
  category TEXT NOT NULL,
  job TEXT,
  "userId" TEXT NOT NULL REFERENCES "User"(id),
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- جدول المكالمات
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

-- إضافة مستخدمين افتراضيين
INSERT INTO "User" (username, password, "displayName", role) VALUES
  ('admin', 'admin', 'Dr. Hosam', 'admin'),
  ('ahmed', '1234', 'أحمد محمد', 'agent')
ON CONFLICT (username) DO NOTHING;
```

> 💡 يمكنك أيضاً نسخ هذا الكود من ملف `supabase-setup.sql` في مجلد المشروع

### الخطوة 5: تشغيل المشروع

```bash
bun run dev
```

> أو إذا تستخدم npm: `npm run dev`

ثم افتح المتصفح على: **http://localhost:3000**

---

## 🔑 بيانات الدخول الافتراضية

| الدور | اسم المستخدم | كلمة المرور |
|-------|-------------|-------------|
| **مدير** | `admin` | `admin` |
| **وكيل** | `ahmed` | `1234` |

> ⚠️ غيّر كلمات المرور فور تسجيل الدخول من لوحة الإدارة

---

## 📱 وصف الشاشات

### 1. شاشة تسجيل الدخول
أول شاشة تظهر. أدخل اسم المستخدم وكلمة المرور.

### 2. شاشة إضافة Lead
- أدخل بيانات العميل (الاسم، الرقم، المصدر، الفئة)
- **بحث سريع** للعملاء المسجلين مسبقاً
- عرض أسعار حسب الفئة المختارة

### 3. شاشة المكالمة
- **مؤقت** لتتبع مدة المكالمة
- **تقييم 4 محاور**: Fit / Need / Budget / Timeline
- **نتيجة تلقائية**: Hot 🔥 / Warm ☀️ / Cold ❄️
- **سكربتات** مخصصة حسب الفئة والنتيجة
- **اعتراضات وردود** مقترحة

### 4. شاشة نتيجة المكالمة
- اختيار نتيجة المكالمة (حجز / إرسال تفاصيل / مكالمة ثانية / رفض)
- تحديد تاريخ المتابعة
- تسجيل الاعتراض والوعد
- **رسالة واتساب** جاهزة (قابلة للتعديل)
- نسخ أو إرسال مباشر عبر واتساب

### 5. سجل العملاء
- عرض كل العملاء مع إحصائيات
- **بحث** بالاسم أو الرقم
- **تصفية** حسب الفئة والنتيجة
- بدء **مكالمة جديدة** مع عميل مسجل
- عرض **تاريخ المكالمات** لكل عميل

### 6. لوحة الإدارة (للمدير فقط)
- **إدارة المستخدمين**: إضافة / تعديل / حذف
- **السكربتات والرسائل**: إضافة / تعديل / حذف لكل فئة ومستوى
- **الرسائل التلقائية**: تخصيص قالب واتساب مع معاينة

---

## 🗂️ هيكل المجلدات

```
easpr-sales-companion/
│
├── src/
│   ├── app/                        ← الصفحات و API
│   │   ├── page.tsx                ← المتحكم الرئيسي
│   │   ├── layout.tsx              ← التصميم العام
│   │   └── api/                    ← نقاط الاتصال (Backend)
│   │       ├── auth/login/         ← تسجيل الدخول
│   │       ├── leads/              ← إنشاء/جلب العملاء
│   │       ├── notifications/      ← الإشعارات
│   │       ├── settings/           ← الإعدادات
│   │       └── users/              ← إدارة المستخدمين
│   │
│   ├── components/                 ← مكونات الواجهة
│   │   ├── login-screen.tsx        ← شاشة الدخول
│   │   ├── lead-intake.tsx         ← إضافة عميل
│   │   ├── call-screen.tsx         ← شاشة المكالمة
│   │   ├── outcome-screen.tsx      ← نتيجة المكالمة
│   │   ├── leads-history.tsx       ← سجل العملاء
│   │   ├── admin-panel.tsx         ← لوحة الإدارة
│   │   ├── notification-bell.tsx   ← جرس الإشعارات
│   │   └── ui/                     ← مكونات عامة (shadcn/ui)
│   │
│   └── lib/                        ← مكتبات ومساعدات
│       ├── store.ts                ← إدارة الحالة (Zustand)
│       ├── db.ts                   ← اتصال قاعدة البيانات
│       └── data/config.ts          ← بيانات ثابتة (أسعار، سكربتات...)
│
├── prisma/
│   └── schema.prisma               ← تصميم قاعدة البيانات
│
├── public/                         ← ملفات عامة (صور، أيقونات)
│
├── .env.example                    ← نمط ملف الإعدادات
├── supabase-setup.sql              ← كود إنشاء جداول Supabase
├── package.json                    ← قائمة المكتبات
├── tailwind.config.ts              ← إعدادات التصميم
└── tsconfig.json                   ← إعدادات TypeScript
```

---

## 🎨 التقنيات المستخدمة

| التقنية | الوظيفة |
|---------|---------|
| **Next.js 16** | إطار عمل الويب |
| **TypeScript** | لغة برمجة آمنة |
| **Tailwind CSS 4** | تصميم وستايل |
| **shadcn/ui** | مكونات جاهزة |
| **Zustand** | إدارة الحالة |
| **Supabase** | قاعدة بيانات سحابية |
| **Lucide Icons** | أيقونات |
| **Sonner** | إشعارات التنبيه |

---

## ❓ الأسئلة الشائعة

### كيف أضيف مستخدم جديد؟
سجل دخول كمدير (admin/admin) ← اضغط على أيقونة الإعدادات ⚙️ ← تبويب "إدارة المستخدمين" ← "إضافة مستخدم"

### كيف أغيّر قالب رسالة واتساب؟
لوحة الإدارة ← تبويب "الرسائل التلقائية" ← عدّل القالب ← اضغط "حفظ القالب"

### كيف أبحث عن عميل مسجل؟
من شاشة "إضافة Lead" ← اضغط على "عميل مسجل؟ ابحث هنا" ← اكتب اسم أو رقم

### كيف أعرف أن هناك متابعة قادمة؟
جرس الإشعارات 🔔 في أعلى الشاشة يعرض عدد المتابعات القادمة. يتحقق تلقائياً كل 30 ثانية.

---

## 📞 الدعم

لأي استفسار أو مشكلة، تواصل مع فريق التطوير.

---

**EASPR Academy** 💪
ACE-CES Corrective Exercise Specialist Program
