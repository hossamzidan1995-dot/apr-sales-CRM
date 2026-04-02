import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId مطلوب' }, { status: 400 });
    }

    // Fetch all leads for this user
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false });

    if (leadsError) throw leadsError;

    // Fetch all calls for these leads
    if (leads && leads.length > 0) {
      const leadIds = leads.map((l) => l.id);

      const { data: calls, error: callsError } = await supabase
        .from('calls')
        .select('*')
        .in('leadId', leadIds)
        .order('createdAt', { ascending: false });

      if (callsError) throw callsError;

      // Group calls by leadId
      const callsByLead = new Map<string, any[]>();
      if (calls) {
        for (const call of calls) {
          const existing = callsByLead.get(call.leadId) || [];
          existing.push(call);
          callsByLead.set(call.leadId, existing);
        }
      }

      const leadsWithCalls = leads.map((lead) => ({
        ...lead,
        calls: callsByLead.get(lead.id) || [],
      }));

      return NextResponse.json({ leads: leadsWithCalls });
    }

    return NextResponse.json({ leads: leads || [] });
  } catch (error) {
    console.error('Fetch leads error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ في جلب البيانات' },
      { status: 500 }
    );
  }
}
