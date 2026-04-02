import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get('userId');
  if (!userId) {
    return NextResponse.json({ error: 'userId مطلوب' }, { status: 400 });
  }

  try {
    // Find all calls with non-empty followUpDate, not dismissed
    const { data: calls, error } = await supabase
      .from('calls')
      .select('*, leads(id, name, phone, category)')
      .eq('userId', userId)
      .not('followUpDate', 'eq', '')
      .eq('dismissed', false)
      .order('followUpDate', { ascending: true });

    if (error) throw error;

    const now = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
    sevenDaysLater.setHours(23, 59, 59, 999);

    const notifications = (calls || [])
      .filter((call) => {
        if (!call.followUpDate) return false;
        const fDate = new Date(call.followUpDate);
        return fDate <= sevenDaysLater;
      })
      .map((call) => {
        const followUpDate = new Date(call.followUpDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        followUpDate.setHours(0, 0, 0, 0);

        const diffMs = followUpDate.getTime() - today.getTime();
        const daysUntil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        const isOverdue = daysUntil < 0;

        return {
          callId: call.id,
          leadId: call.leads.id,
          leadName: call.leads.name,
          leadPhone: call.leads.phone,
          leadCategory: call.leads.category,
          followUpDate: call.followUpDate,
          outcome: call.outcome,
          objection: call.objection,
          promise: call.promise,
          daysUntil,
          isOverdue,
        };
      })
      .sort((a, b) => a.daysUntil - b.daysUntil);

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Fetch notifications error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ في جلب الإشعارات' },
      { status: 500 }
    );
  }
}
