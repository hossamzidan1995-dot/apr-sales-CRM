import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET(request: NextRequest) {
  const role = request.nextUrl.searchParams.get('role');
  if (role !== 'admin') {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
  }

  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, username, "displayName", role, "createdAt"')
      .order('createdAt', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ users: users || [] });
  } catch (error) {
    console.error('Fetch users error:', error);
    return NextResponse.json({ error: 'خطأ في جلب المستخدمين' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const role = request.nextUrl.searchParams.get('role');
  if (role !== 'admin') {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
  }

  const body = await request.json();
  const { username, password, displayName, role: userRole } = body;

  if (!username || !password || !displayName) {
    return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 });
  }

  try {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single();

    if (existing) {
      return NextResponse.json({ error: 'اسم المستخدم موجود بالفعل' }, { status: 409 });
    }

    const { data: user, error } = await supabase
      .from('users')
      .insert({
        username,
        password,
        displayName,
        role: userRole || 'agent',
      })
      .select('id, username, "displayName", role, "createdAt"')
      .single();

    if (error) throw error;

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json({ error: 'خطأ في إنشاء المستخدم' }, { status: 500 });
  }
}
