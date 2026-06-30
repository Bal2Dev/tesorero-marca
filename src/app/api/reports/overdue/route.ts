import { NextResponse } from 'next/server';
import { MemberService } from '@/lib/services/member.service';
import { apiHandler } from '@/lib/api-utils';

// GET /api/reports/overdue?months=3
export const GET = apiHandler(async (req: Request) => {
  const url = new URL(req.url);
  const monthsStr = url.searchParams.get('months');
  
  // Por defecto 3 meses, o el valor que venga en la query
  const monthsThreshold = monthsStr ? parseInt(monthsStr, 10) : 3;

  const defaulters = await MemberService.getOverdue(monthsThreshold);

  return NextResponse.json({
    report: 'overdue_members',
    threshold: monthsThreshold,
    total: defaulters.length,
    data: defaulters
  });
});
