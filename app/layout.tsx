import './globals.css';

export const metadata = {
  title: 'URL Click Tracker',
  description: 'Logs timestamps when a URL with a given id is opened.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
