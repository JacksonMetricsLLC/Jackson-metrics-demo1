import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  const supabase = createClient(
    'https://supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsdWlkYmFmY2VieXV6d3pnemJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMDY5MDYsImV4cCI6MjExMTU4MjkwNn0.4qSbkIzqIZX2FftDuVrYJYHFF38SapPFbS-wiJIlDkc'
  );

  const payload = await request.json();
  const issue = payload.record;

  const { data: dept, error: deptError } = await supabase
    .from('city_departments')
    .select('*')
    .eq('city_id', issue.city_id)
    .eq('ward', issue.ward)
    .eq('category', issue.category)
    .single();

  if (!dept) {
    console.log('No matching rule:', { issue, deptError });
    return NextResponse.json({ message: 'No matching rule', issue, deptError });
  }

  const emailRes = await fetch('https://resend.com', {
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

  const emailData = await emailRes.json();
  console.log('Resend response:', emailData);

  await supabase
    .from('municipal_issues')
    .update({
      routed_to_department: dept.department_name,
      notification_sent: true,
    })
    .eq('id', issue.id);

  return NextResponse.json({ routed_to: dept.department_name, emailData });
}
