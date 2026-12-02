import { headers } from 'next/headers';
import { logClick } from '@/lib/db';

// Make sure Next renders this per-request and does not cache it.
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function TrackPage({
  params,
}: {
  params: { id: string };
}) {
  const h = headers();
  const id = decodeURIComponent(params.id);

  try {
    await logClick({
      id,
      timestamp: new Date().toISOString(),
      userAgent: h.get('user-agent') ?? undefined,
      ip: h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined,
      referer: h.get('referer') ?? undefined,
    });
  } catch (err) {
    // Don't surface errors to the visitor; log to serverless function logs.
    console.error('Failed to log click', err);
  }

  return (
    <main>
      <h1>Thanks!</h1>
      <p>Your visit has been recorded.</p>
      <p className="muted">ID: <code>{id}</code></p>
    </main>
  );
}
