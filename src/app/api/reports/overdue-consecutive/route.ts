import { NextResponse } from 'next/server';
import { getOverdueConsecutive } from '@/lib/services/reports.service';
import { apiHandler } from '@/lib/api-utils';

// GET /api/reports/overdue-consecutive?threshold=4&to=YYYY-MM
export const GET = apiHandler(async (req: Request) => {
  const url = new URL(req.url);
  const thresholdStr = url.searchParams.get('threshold');
  const to = url.searchParams.get('to') || undefined;

  const threshold = thresholdStr ? parseInt(thresholdStr, 10) : 4;

  const data = await getOverdueConsecutive({ threshold, to });

  return NextResponse.json({
    report: 'overdue_consecutive',
    threshold,
    total: data.length,
    data
  });
});
