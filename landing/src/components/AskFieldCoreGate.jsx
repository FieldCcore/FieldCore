// Server Component — checks feature flag and provider configuration before
// rendering the Ask FieldCore client component.
//
// LOCAL DEVELOPMENT: renders unconditionally when NODE_ENV === 'development'
// so the owner can test the full UI without a production provider key.
// NODE_ENV is set by the Next.js runtime, not by any visitor-controllable
// input, and is 'production' under `next build` + `next start`.
//
// PRODUCTION gate (unchanged) — renders null when:
//   • ASK_FIELDCORE_ENABLED is not 'true'
//   • No provider API key is configured
//
// OWNER DECISION REQUIRED before production enablement: see askProvider.js.
//
// AskFieldCoreLoader is a Client Component that owns the next/dynamic call
// (ssr: false is not allowed directly in a Server Component).
import AskFieldCoreLoader from '@/components/AskFieldCoreLoader';

export default function AskFieldCoreGate() {
  // Development-only path — dead code in production (NODE_ENV is 'production'
  // under next build + next start, never 'development').
  if (process.env.NODE_ENV === 'development') {
    return <AskFieldCoreLoader />;
  }

  // Production gate — unchanged
  const enabled     = process.env.ASK_FIELDCORE_ENABLED === 'true';
  const hasProvider = !!(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY);
  if (!enabled || !hasProvider) return null;

  return <AskFieldCoreLoader />;
}
