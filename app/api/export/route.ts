import { NextRequest } from 'next/server';
import { getAllClicks } from '@/lib/db';
import { formatIsraelTime } from '@/lib/time';

export const dynamic = 'force-dynamic';

function csvEscape(v: string | undefined): string {
  if (v == null) return '';
  const s = String(v);
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key');
  const adminKey = process.env.ADMIN_KEY;

  if (!adminKey || key !== adminKey) {
    return new Response('Unauthorized', { status: 401 });
  }

  const clicks = await getAllClicks();
  const sorted = [...clicks].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const header = 'time_israel,timestamp_utc,id,ip,user_agent,referer\n';
  const rows = sorted
    .map((c) =>
      [
        formatIsraelTime(c.timestamp),
        c.timestamp,
        c.id,
        c.ip,
        c.userAgent,
        c.referer,
      ]
        .map(csvEscape)
        .join(',')
    )
    .join('\n');

  return new Response(header + rows + '\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="clicks.csv"',
      'cache-control': 'no-store',
    },
  });
}
