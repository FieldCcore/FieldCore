'use client';
import dynamic from 'next/dynamic';

// Thin Client Component wrapper so the Server Component gate can stay server-only
// while AskFieldCore is still code-split and rendered only in the browser.
const AskFieldCore = dynamic(
  () => import('@/components/AskFieldCore'),
  { ssr: false }
);

export default function AskFieldCoreLoader() {
  return <AskFieldCore />;
}
