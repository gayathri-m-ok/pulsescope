import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono, Cormorant_Garamond } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: 'PulseScope — Multimodal Brand & Consumer Psychology Studio',
  description: 'A within-subjects testbed comparing a static high-urgency storefront with a kinetic 3D visual treat.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${mono.variable} ${cormorant.variable}`}>
      <body className={`${cormorant.variable} bg-[#F8F7F4] font-sans text-[#23262F] antialiased`}>{children}</body>
    </html>
  );
}