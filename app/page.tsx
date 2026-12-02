export default function Home() {
  return (
    <main>
      <h1>URL Click Tracker</h1>
      <p>A minimal tool that logs when a URL with a given id is opened.</p>

      <h2>Usage</h2>
      <p>Give each participant a URL like:</p>
      <pre>https://your-app.vercel.app/t/alice-day-1</pre>
      <p>
        Each visit records the id, timestamp (UTC), user agent, IP, and referer
        to a Redis list.
      </p>

      <h2>View data</h2>
      <p>
        Go to <code>/admin?key=YOUR_ADMIN_KEY</code> to see per-id counts, the
        most recent 200 visits, and download the full log as CSV.
      </p>

      <h2>Notes</h2>
      <p className="muted">
        You are responsible for complying with applicable privacy laws
        (consent, retention, data subject rights). This tool stores IP addresses
        and user-agent strings by default; edit <code>app/t/[id]/page.tsx</code>{' '}
        if you want to collect less.
      </p>
    </main>
  );
}
