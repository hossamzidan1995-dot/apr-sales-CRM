import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function PUT(
  _request: NextRequest,
  { params }: { params: Promise<{ callId: string }> }
) {
  const { callId } = await params;

  try {
    const { error } = await supabase
      .from('calls')
      .update({ dismissed: true })
      .eq('id', callId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'خطأ في تجاهل الإشعار' }, { status: 500 });
  }
}
