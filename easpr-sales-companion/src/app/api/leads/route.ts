import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { lead, call, userId, existingLeadId } = body;

    if (!call || !userId) {
      return NextResponse.json({ error: 'البيانات مطلوبة' }, { status: 400 });
    }

    // Case 1: New call for existing lead
    if (existingLeadId) {
      const { data: existingLead, error: findError } = await supabase
        .from('leads')
        .select('*')
        .eq('id', existingLeadId)
        .eq('userId', userId)
        .single();

      if (findError || !existingLead) {
        return NextResponse.json({ error: 'العميل غير موجود' }, { status: 404 });
      }

      const { data: createdCall, error: callError } = await supabase
        .from('calls')
        .insert({
          leadId: existingLeadId,
          userId,
          score: call.score || 0,
          scoreLabel: call.scoreLabel || '',
          fit: call.fit || '',
          need: call.need || '',
          budget: call.budget || '',
          timeline: call.timeline || '',
          callDuration: call.callDuration || 0,
          outcome: call.outcome || '',
          objection: call.objection || '',
          promise: call.promise || '',
          personal: call.personal || '',
          followUpDate: call.followUpDate || '',
          waMessage: call.waMessage || '',
        })
        .select()
        .single();

      if (callError) throw callError;

      return NextResponse.json({
        lead: existingLead,
        call: createdCall,
        success: true,
        isFollowUp: true,
      });
    }

    // Case 2: New lead with new call
    if (!lead || !lead.name || !lead.phone || !lead.source || !lead.category) {
      return NextResponse.json({ error: 'بيانات Lead الأساسية مطلوبة' }, { status: 400 });
    }

    // Check if lead with same phone exists for this user
    const { data: existingPhoneLead } = await supabase
      .from('leads')
      .select('*')
      .eq('phone', lead.phone)
      .eq('userId', userId)
      .single();

    let createdLead;

    if (existingPhoneLead) {
      // Update existing lead info and add new call
      const { data: updatedLead, error: updateError } = await supabase
        .from('leads')
        .update({
          name: lead.name || existingPhoneLead.name,
          source: lead.source || existingPhoneLead.source,
          category: lead.category || existingPhoneLead.category,
          job: lead.job || existingPhoneLead.job,
        })
        .eq('id', existingPhoneLead.id)
        .select()
        .single();

      if (updateError) throw updateError;

      const { data: newCall, error: callError } = await supabase
        .from('calls')
        .insert({
          leadId: existingPhoneLead.id,
          userId,
          score: call.score || 0,
          scoreLabel: call.scoreLabel || '',
          fit: call.fit || '',
          need: call.need || '',
          budget: call.budget || '',
          timeline: call.timeline || '',
          callDuration: call.callDuration || 0,
          outcome: call.outcome || '',
          objection: call.objection || '',
          promise: call.promise || '',
          personal: call.personal || '',
          followUpDate: call.followUpDate || '',
          waMessage: call.waMessage || '',
        })
        .select()
        .single();

      if (callError) throw callError;

      createdLead = { ...updatedLead, calls: [newCall] };
    } else {
      // Create new lead with call
      const { data: newLead, error: leadError } = await supabase
        .from('leads')
        .insert({
          name: lead.name,
          phone: lead.phone,
          source: lead.source,
          category: lead.category,
          job: lead.job || null,
          userId,
        })
        .select()
        .single();

      if (leadError) throw leadError;

      const { data: newCall, error: callError } = await supabase
        .from('calls')
        .insert({
          leadId: newLead.id,
          userId,
          score: call.score || 0,
          scoreLabel: call.scoreLabel || '',
          fit: call.fit || '',
          need: call.need || '',
          budget: call.budget || '',
          timeline: call.timeline || '',
          callDuration: call.callDuration || 0,
          outcome: call.outcome || '',
          objection: call.objection || '',
          promise: call.promise || '',
          personal: call.personal || '',
          followUpDate: call.followUpDate || '',
          waMessage: call.waMessage || '',
        })
        .select()
        .single();

      if (callError) throw callError;

      createdLead = { ...newLead, calls: [newCall] };
    }

    return NextResponse.json({ lead: createdLead, success: true });
  } catch (error) {
    console.error('Create lead error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ في حفظ البيانات' },
      { status: 500 }
    );
  }
}
