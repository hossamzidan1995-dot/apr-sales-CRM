import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { SCRIPTS, OBJECTIONS } from '@/lib/data/config';
import { CATEGORY_LABELS } from '@/lib/data/config';

type CategoryKey = 'pe-student' | 'pe-grad' | 'non-specialist';
type ScoreLevel = 'hot' | 'warm' | 'cold';
const CATEGORIES: CategoryKey[] = ['pe-student', 'pe-grad', 'non-specialist'];
const SCORE_LEVELS: ScoreLevel[] = ['hot', 'warm', 'cold'];

export async function GET() {
  try {
    const { data: dbSettings, error } = await supabase
      .from('settings')
      .select('*');

    if (error) throw error;

    const settingMap = new Map((dbSettings || []).map((s: any) => [s.key, s.value]));

    const scripts: Record<string, Record<string, { title: string; content: string }[]>> = {};
    const objections: Record<string, Record<string, { objection: string; response: string; tip: string }[]>> = {};

    for (const cat of CATEGORIES) {
      scripts[cat] = {};
      objections[cat] = {};
      for (const level of SCORE_LEVELS) {
        const scriptKey = `script_${cat}_${level}`;
        const objKey = `objections_${cat}_${level}`;

        const scriptValue = settingMap.get(scriptKey);
        if (scriptValue) {
          try {
            const parsed = JSON.parse(scriptValue);
            scripts[cat][level] = Array.isArray(parsed) ? parsed : SCRIPTS[cat]?.[level] || [];
          } catch {
            scripts[cat][level] = SCRIPTS[cat]?.[level] || [];
          }
        } else {
          scripts[cat][level] = SCRIPTS[cat]?.[level] || [];
        }

        const objValue = settingMap.get(objKey);
        if (objValue) {
          try {
            objections[cat][level] = JSON.parse(objValue);
          } catch {
            objections[cat][level] = OBJECTIONS[cat]?.[level] || [];
          }
        } else {
          objections[cat][level] = OBJECTIONS[cat]?.[level] || [];
        }
      }
    }

    const waTemplate = settingMap.get('wa_template') || '';

    return NextResponse.json({
      scripts,
      objections,
      waTemplate,
      settings: dbSettings || [],
    });
  } catch (error) {
    console.error('Fetch settings error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ في جلب الإعدادات' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { key, value, label, type } = body;

  if (!key || value === undefined) {
    return NextResponse.json({ error: 'المفتاح والقيمة مطلوبان' }, { status: 400 });
  }

  try {
    // Upsert: try to update, if not found insert
    const { data: existing } = await supabase
      .from('settings')
      .select('id')
      .eq('key', key)
      .single();

    let setting;

    if (existing) {
      const { data, error } = await supabase
        .from('settings')
        .update({
          value,
          label: label || key,
          type: type || 'text',
          updatedAt: new Date().toISOString(),
        })
        .eq('key', key)
        .select()
        .single();

      if (error) throw error;
      setting = data;
    } else {
      const { data, error } = await supabase
        .from('settings')
        .insert({
          key,
          value,
          label: label || key,
          type: type || 'text',
        })
        .select()
        .single();

      if (error) throw error;
      setting = data;
    }

    return NextResponse.json({ setting });
  } catch (error) {
    console.error('Save setting error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ في حفظ الإعداد' },
      { status: 500 }
    );
  }
}
