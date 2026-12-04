import { getAllClicks } from '@/lib/db';
import { formatIsraelTime } from '@/lib/time';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: { key?: string };
}) {
  const adminKey = process.env.ADMIN_KEY;

  if (!adminKey) {
    return (
      <main>
        <h1>Admin not configured</h1>
        <p>
          Set the <code>ADMIN_KEY</code> environment variable in Vercel
          (Project → Settings → Environment Variables), then redeploy.
        </p>
      </main>
    );
  }

  if (searchParams.key !== adminKey) {
    return (
      <main>
        <h1>Admin</h1>
        <p>
          Add <code>?key=YOUR_ADMIN_KEY</code> to the URL to view the logs.
        </p>
      </main>
    );
  }

  const clicks = await getAllClicks();
  const sorted = [...clicks].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const byId = new Map<string, number>();
  for (const c of clicks) byId.set(c.id, (byId.get(c.id) ?? 0) + 1);
  const summary = [...byId.entries()].sort((a, b) => b[1] - a[1]);

  const csvHref = `/api/export?key=${encodeURIComponent(adminKey)}`;

  return (
    <main>
      <h1>Click logs</h1>
      <p>
        {clicks.length} total {clicks.length === 1 ? 'visit' : 'visits'} across{' '}
        {byId.size} {byId.size === 1 ? 'id' : 'ids'}.{' '}
        <a href={csvHref} className="button" style={{ marginLeft: '0.5rem' }}>
          Download CSV
        </a>
      </p>

      <h2>By id</h2>
      {summary.length === 0 ? (
        <p className="muted">No visits yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Visits</th>
            </tr>
          </thead>
          <tbody>
            {summary.map(([id, n]) => (
              <tr key={id}>
                <td>
                  <code>{id}</code>
                </td>
                <td>{n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Recent visits</h2>
      {sorted.length === 0 ? (
        <p className="muted">No visits yet.</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Time (Asia/Jerusalem)</th>
                <th>ID</th>
                <th>IP</th>
                <th>User Agent</th>
                <th>Referer</th>
              </tr>
            </thead>
            <tbody>
              {sorted.slice(0, 200).map((c, i) => (
                <tr key={i}>
                  <td>{formatIsraelTime(c.timestamp)}</td>
                  <td>
                    <code>{c.id}</code>
                  </td>
                  <td>{c.ip ?? ''}</td>
                  <td className="muted">{c.userAgent ?? ''}</td>
                  <td className="muted">{c.referer ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {sorted.length > 200 && (
            <p className="muted">
              Showing most recent 200. Download the CSV for the full log.
            </p>
          )}
        </>
      )}
    </main>
  );
}
