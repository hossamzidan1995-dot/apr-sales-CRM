// USERS (seed data)
export const USERS = [
  { username: 'ahmed', password: '1234', displayName: 'أحمد محمد', role: 'agent' },
  { username: 'admin', password: 'admin', displayName: 'Dr. Hosam', role: 'admin' },
];

// PRICING
export const PRICING: Record<string, { full: number; early: number; discount: number; group: number }> = {
  'pe-student': { full: 17000, early: 11499, discount: 32, group: 10349 },
  'pe-grad': { full: 17000, early: 11999, discount: 29, group: 10799 },
  'non-specialist': { full: 23000, early: 13999, discount: 39, group: 12599 }
};

// CATEGORY LABELS
export const CATEGORY_LABELS: Record<string, string> = {
  'pe-student': 'طالب تربية',
  'pe-grad': 'خريج تربية',
  'non-specialist': 'خارج المجال'
};

// SOURCE OPTIONS
export const SOURCES = [
  { value: 'whatsapp', label: 'واتساب' },
  { value: 'phone', label: 'تليفون' },
  { value: 'dm', label: 'DM' },
  { value: 'referral', label: 'إحالة' },
  { value: 'ad', label: 'إعلان' },
  { value: 'website', label: 'موقع' },
];

// OUTCOME OPTIONS
export const OUTCOMES = [
  { value: 'booked', label: 'حجز مباشر' },
  { value: 'sent_details', label: 'أرسلت تفاصيل' },
  { value: 'scheduled_2nd', label: 'مكالمة ثانية' },
  { value: 'thinking', label: 'هفكر / رفض' },
];

// SCORING QUESTIONS
export const SCORING_QUESTIONS: Record<string, {
  fit: { label: string; points: number }[];
  need: { label: string; points: number }[];
  budget: { label: string; points: number }[];
  timeline: { label: string; points: number }[];
}> = {
  'pe-student': {
    fit: [
      { label: 'سنة 3-4 (قريب من التخرج)', points: 28 },
      { label: 'سنة 2', points: 20 },
      { label: 'سنة 1', points: 15 }
    ],
    need: [
      { label: 'عنده مشاكل حقيقية (ما يعرفش يحل إصابات/ألم)', points: 28 },
      { label: 'يريد تطوير مهاراته والتميز عن زملائه', points: 20 },
      { label: 'يريد شهادة إضافية فقط', points: 12 }
    ],
    budget: [
      { label: 'قادر يدفع كامل أو بتقسيط بسيط', points: 20 },
      { label: 'محتاج تقسيط لكن ملتزم', points: 15 },
      { label: 'غير متأكد من قدرته', points: 8 }
    ],
    timeline: [
      { label: 'أول دفعة متاحة', points: 20 },
      { label: 'خلال 3-6 شهور', points: 12 },
      { label: 'غير محدد / بفكر', points: 6 }
    ]
  },
  'pe-grad': {
    fit: [
      { label: 'يعمل في التدريب/التعليم الرياضي', points: 28 },
      { label: 'يعمل خارج المجال', points: 18 },
      { label: 'لا يعمل حالياً', points: 15 }
    ],
    need: [
      { label: 'يعاني من مشاكل حقيقية (إصابات متكررة/خسارة عملاء)', points: 28 },
      { label: 'يريد تطوير مهاراته وزيادة دخله', points: 20 },
      { label: 'يريد شهادة إضافية فقط', points: 12 }
    ],
    budget: [
      { label: 'قادر يدفع كامل أو بتقسيط بسيط', points: 20 },
      { label: 'محتاج تقسيط لكن ملتزم', points: 15 },
      { label: 'غير متأكد من قدرته', points: 8 }
    ],
    timeline: [
      { label: 'أول دفعة متاحة', points: 20 },
      { label: 'خلال 3-6 شهور', points: 12 },
      { label: 'غير محدد / بفكر', points: 6 }
    ]
  },
  'non-specialist': {
    fit: [
      { label: 'مرتبط بالحركة (yoga/pilates/gym instructor)', points: 22 },
      { label: 'غير مرتبط بالمجال تماماً', points: 10 }
    ],
    need: [
      { label: 'عنده خطة واضحة لتغيير المسار المهني', points: 28 },
      { label: 'يريد دخل إضافي أو مهنة جديدة', points: 20 },
      { label: 'مجرد فضول أو اهتمام شخصي', points: 12 }
    ],
    budget: [
      { label: 'قادر يدفع كامل أو بتقسيط بسيط', points: 20 },
      { label: 'محتاج تقسيط لكن ملتزم', points: 15 },
      { label: 'غير متأكد من قدرته', points: 8 }
    ],
    timeline: [
      { label: 'أول دفعة متاحة', points: 20 },
      { label: 'خلال 3-6 شهور', points: 12 },
      { label: 'غير محدد / بفكر', points: 6 }
    ]
  }
};

// SCRIPTS per category × score level (array of title+content objects)
export const SCRIPTS: Record<string, Record<string, { title: string; content: string }[]>> = {
  'pe-student': {
    hot: [
      { title: 'نص إغلاق - التخرج والتميز', content: '"أنت في السنة الأخيرة — تخرج وأنت فعلاً مختلف عن زملائك. الـ early bird بيوفرلك 5,500 جنيه، والتقسيط متاح."' },
      { title: 'نص إغلاق - التقسيط', content: '"الـ early bird بيوفرلك 5,500 جنيه، والتقسيط متاح على 3 أشهر أو 6 أشهر — يبقى شهرياً حاجة بسيطة."' },
    ],
    warm: [
      { title: 'نص متابعة - القيمة المهنية', content: '"السنة الجاية هتتخرج ومعاك شهادة ACE معتمدة دولياً — ده فرق كبير في سوق الشغل. وفيه تقسيط مريح."' },
      { title: 'نص متابعة - التفكير والمقارنة', content: '"فاهمك تماماً. خد وقتك تفكر، بس خد بالك إن الأماكن محدودة والـ early bird بينتهي. ممكن نرتبلك مكالمة تانية بعد يومين؟"' },
    ],
    cold: [
      { title: 'نص إعادة توجيه - المجاني', content: '"البرنامج ده مناسب أكتر لطلبة السنة التالتة والرابعة. لكن ممكن تتابع محتوى مجاني على صفحتنا وترجعلنا السنة الجاية."' },
    ],
  },
  'pe-grad': {
    hot: [
      { title: 'نص إغلاق - ROI والتقسيط', content: '"أنت في السوق فعلاً — الفرق بين مدرب عادي ومدرب له قيمة أعلى هو قدرته على تقييم وحماية العميل. ومع التقسيط، الاستثمار ده بيرجعلك أضعاف."' },
      { title: 'نص إغلاق - المقارنة مع السوق', content: '"عميل واحد بس = البرنامج اتدفعلك. لو خسرت عميل واحد بسبب إصابة، ده أكتر من التكلفة بتاعتك. وفيه تقسيط مريح."' },
    ],
    warm: [
      { title: 'نص متابعة - القيمة والفرق', content: '"أنت بالفعل في السوق — الفرق بين مدرب عادي ومدرب له قيمة أعلى هو قدرته على تقييم وحماية العميل. ومع التقسيط، الاستثمار ده بيرجعلك أضعاف من أول شهر."' },
      { title: 'نص متابعة - المتابعة والمقارنة', content: '"فاهمك. خد وقتك وقارن، بس الدفعة الجاية قريبة. ممكن نكلمك بعد يومين نشوف؟"' },
    ],
    cold: [
      { title: 'نص إعادة توجيه - المجاني', content: '"حالياً الأولوية للناس اللي شغالين في المجال فعلاً. لكن ممكن تشوف المحتوى المجاني وتتابع معانا."' },
    ],
  },
  'non-specialist': {
    hot: [
      { title: 'نص إغلاق - الميزة التنافسية', content: '"خلفيتك قريبة من الموضوع، وده ميزة. البرنامج هيديك أداة قوية لو عايز تدخل المجال بشكل احترافي. والـ early bird بيوفرلك 9,000 جنيه."' },
      { title: 'نص إغلاق - التقسيط والتغيير', content: '"الـ early bird بيوفرلك 9,000 جنيه، والتقسيط متاح. ده استثمار في مسار مهني جديد — وهيرجعلك أضعاف."' },
    ],
    warm: [
      { title: 'نص متابعة - الالتزام والتقسيط', content: '"البرنامج ده محتاج التزام حقيقي من حد عايز يغيّر مساره المهني — مش مجرد فضول. لو أنت جاد، فيه تقسيط وبنساعدك."' },
      { title: 'نص متابعة - التفكير الجاد', content: '"فاهمك تماماً. خد وقتك تفكر، بس البرنامج محتاج التزام. فكر كويس وارجعلي نشوف لو فيه fit."' },
    ],
    cold: [
      { title: 'نص إعادة توجيه - الخلفية والالتزام', content: '"البرنامج مكثف ومحتاج خلفية قريبة أو التزام قوي جداً. حالياً مش شايفين fit واضح — لكن ممكن نعمل follow-up بعد فترة."' },
    ],
  }
};

// OBJECTIONS per category × score level
export const OBJECTIONS: Record<string, Record<string, { objection: string; response: string; tip: string }[]>> = {
  'pe-student': {
    hot: [
      { objection: '"غالي"', response: '"فاهمك. بس فكر كده: الشهادة دي هتفرق معاك من أول يوم تدريب. عميل واحد بس هيدفعلك البرنامج. وفيه تقسيط مريح."', tip: 'Hot: push for urgency + installment offer' },
      { objection: '"محتاج أفكر"', response: '"طبعاً. بس الدفعة الجاية قريبة والأماكن محدودة. وال early bird بيوفرلك 5,500 جنيه. ممكن أحجزلك مكان بعربون بسيط؟"', tip: 'Hot: create scarcity + suggest deposit' }
    ],
    warm: [
      { objection: '"غالي"', response: '"فاهمك. بس لو قارنت بـ NASM-CES اللي $899 (≈45,000 ج) وأونلاين 100%، احنا بنديك ACE اعتماد + تطبيق عملي + عربي بسعر أقل بكتير. وفيه تقسيط."', tip: 'Warm: focus on removing obstacles' },
      { objection: '"محتاج أفكر"', response: '"طبعاً خد وقتك. بس الـ early bird بينتهي قريب. ممكن أكلمك بعد يومين نشوف؟"', tip: 'Warm: suggest follow-up in 48 hours' }
    ],
    cold: [
      { objection: 'أي اعتراض', response: '"فاهمك تماماً. البرنامج مكثف وأنت لسه في بداية دراستك. تابع صفحتنا وارجعلنا لما توصل سنة 3 أو 4 — وقتها هيكون مناسب أكتر."', tip: 'Cold: redirect to free content' }
    ]
  },
  'pe-grad': {
    hot: [
      { objection: '"غالي"', response: '"فاهمك. كام عميل خسرته السنة اللي فاتت بسبب إصابة أو ألم؟ عميل واحد بس = البرنامج اتدفعلك. وفيه تقسيط مريح."', tip: 'Hot: quantify ROI + installment' },
      { objection: '"ليه مش NASM أونلاين؟"', response: '"NASM-CES $899 (≈45,000 ج) وأونلاين 100% بالإنجليزي. احنا بنديك ACE اعتماد + تطبيق عملي + عربي بسعر أقل بكتير."', tip: 'Hot: competitive positioning' }
    ],
    warm: [
      { objection: '"غالي"', response: '"فاهمك. بس الفرق بين مدرب عادي ومدرب له قيمة أعلى هو قدرته على تقييم وحماية العميل. ومع التقسيط، الاستثمار ده بيرجعلك أضعاف."', tip: 'Warm: focus on value + removing obstacles' },
      { objection: '"محتاج أفكر"', response: '"طبعاً. بس الدفعة الجاية قريبة والأماكن محدودة. ممكن أكلمك بعد يومين نشوف؟"', tip: 'Warm: suggest follow-up in 48 hours' }
    ],
    cold: [
      { objection: 'أي اعتراض', response: '"فاهمك. حالياً الأولوية للناس اللي شغالين في المجال فعلاً. لكن ممكن تشوف المحتوى المجاني وتتابع معانا — ونرجعلك لما تكون جاهز."', tip: 'Cold: redirect to free content' }
    ]
  },
  'non-specialist': {
    hot: [
      { objection: '"غالي"', response: '"فاهمك. بس لو شغال yoga أو pilates مثلاً، الشهادة دي هتديك ميزة تنافسية كبيرة. والـ early bird بيوفرلك 9,000 جنيه. وفيه تقسيط."', tip: 'Hot: emphasize competitive edge + installment' },
      { objection: '"مش متأكد إني هعرف أطبق"', response: '"البرنامج مبني على IF:THEN — يعني: لو شفت كذا، اعمل كذا. مش محتاج خلفية طبية معقدة. والتطبيق العملي هيديك الثقة."', tip: 'Hot: simplify + reassure' }
    ],
    warm: [
      { objection: '"غالي"', response: '"فاهمك. بس البرنامج ده استثمار في مسار مهني جديد. لو جاد في التغيير، فيه تقسيط مريح — ونساعدك تبدأ صح."', tip: 'Warm: focus on career change seriousness' },
      { objection: '"محتاج أفكر"', response: '"طبعاً. بس البرنامج محتاج التزام حقيقي — مش مجرد فضول. فكر كويس وارجعلي نشوف لو فيه fit."', tip: 'Warm: test commitment level' }
    ],
    cold: [
      { objection: 'أي اعتراض', response: '"فاهمك. البرنامج مكثف ومحتاج خلفية قريبة أو التزام قوي جداً. حالياً مش شايفين fit واضح — لكن ممكن نعمل follow-up بعد فترة لو حاسس إن الموضوع مناسبك."', tip: 'Cold: honest redirect + gentle follow-up' }
    ]
  }
};

// Helper functions
export function getScoreLabel(score: number): { label: string; level: string; color: string } {
  if (score >= 70) return { label: 'Hot 🔥', level: 'hot', color: '#E24B4A' };
  if (score >= 45) return { label: 'Warm ☀️', level: 'warm', color: '#BA7517' };
  return { label: 'Cold ❄️', level: 'cold', color: '#185FA5' };
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('ar-EG') + ' جنيه';
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function generateWAMessage(
  name: string,
  category: string,
  scoreLabel: string,
  outcome: string
): string {
  const catLabel = CATEGORY_LABELS[category] || category;
  const outcomeLabel = OUTCOMES.find(o => o.value === outcome)?.label || outcome;

  return `مرحباً ${name}،

شكراً لوقتك اليوم في المكالمة معانا. 🙏

الملخص:
🥎 الفئة: ${catLabel}
📊 التقييم: ${scoreLabel}
📋 النتيجة: ${outcomeLabel}

لو عندك أي سؤال أو محتاج مساعدة، متترددش تواصل معانا.

EASPR Academy 💪
ACE-CES Corrective Exercise Specialist`;
}
