import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import AskFieldCoreGate from '@/components/AskFieldCoreGate';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata = {
  title: 'FieldCore — Authorization infrastructure for consequential institutional actions.',
  description: 'FieldCore gives institutions a controlled way to evaluate whether a specific actor is authorized to perform a consequential action — before the action happens.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
        <AskFieldCoreGate />
      </body>
    </html>
  );
}
