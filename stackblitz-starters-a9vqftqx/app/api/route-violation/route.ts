import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const payload = await request.json();
  const issue = payload.record;

  const { data: dept } = await supabase
    .from('city_departments')
    .select('*')
    .eq('city_id', issue.city_id)
    .eq('ward', issue.ward)
    .eq('category', issue.category)
    .single();

  if (!dept) {
    return NextResponse.json({ message: 'No matching rule' });
  }

  await fetch('https://resend.com', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'onboarding@resend.dev',
      to: dept.contact_email,
      subject: `[${issue.priority} Priority] ${issue.ward} Code Violation: ${issue.case_number}`,
      html: `
        <h2>Jackson Metrics Automated Dispatch</h2>
        <p><strong>Department:</strong> ${dept.department_name}</p>
        <p><strong>Ward:</strong> ${issue.ward}</p>
        <p><strong>Category:</strong> ${issue.category}</p>
        <p><strong>Location:</strong> ${issue.address}</p>
        <p><strong>Case ID:</strong> ${issue.case_number}</p>
      `,
    }),
  });

  await supabase
    .from('municipal_issues')
    .update({
      routed_to_department: dept.department_name,
      notification_sent: true,
    })
    .eq('id', issue.id);

  return NextResponse.json({ routed_to: dept.department_name });
}
