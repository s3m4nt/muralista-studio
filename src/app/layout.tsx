import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import './app-overrides.css';
import { BRAND } from '@/lib/brand';

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'] });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400'] });

export const metadata: Metadata = {
  title: BRAND.name,
  description: `${BRAND.name} enriches educational and community spaces through meaningful public art.`,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      style={
        {
          '--font-sans': `${inter.style.fontFamily}, system-ui, sans-serif`,
          '--font-mono': `${mono.style.fontFamily}, ui-monospace, monospace`,
        } as React.CSSProperties
      }
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
