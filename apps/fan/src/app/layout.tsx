import './globals.css';

export const metadata = {
  title: 'ArenaOS Fan Portal',
  description: 'FIFA World Cup 2026 Spectator Wayfinding',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
