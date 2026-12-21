// Ask FieldCore — public knowledge corpus.
// ALLOWLIST of genuinely public, indexed routes — must stay in sync with sitemap.js.
// Routes that become retired, noindex, or redirected are removed here automatically
// when this module is updated alongside sitemap.js.
//
// Content is derived from the shared data sources (faqData, assuranceData)
// plus curated page content from the allowlisted routes. It is never assembled
// from private files, test fixtures, source comments, or unpublished content.

import { FAQ_ITEMS } from '@/data/faqData';
import { ASSURANCE_STATUS_ITEMS } from '@/data/assuranceData';
import { validateAnswer } from '@/lib/askValidator';
import { SUPPLEMENTAL_KNOWLEDGE } from '@/lib/askSupplementalKnowledge';

// ── Supplemental entry validation ─────────────────────────────────────────────
//
// Runs at module load (server start / test import) so banned content in any
// approved entry prevents the server from starting and is caught by CI.

export function validateSupplementalEntry(entry) {
  return validateAnswer(entry.content);
}

const _approved = SUPPLEMENTAL_KNOWLEDGE.filter(e => e.approved === true);
for (const entry of _approved) {
  const result = validateSupplementalEntry(entry);
  if (!result.valid) {
    throw new Error(
      `[askCorpus] Supplemental entry "${entry.id}" failed validation: ${result.reason}`
    );
  }
}

// Canonical allowlist — same source of truth as sitemap.js.
export const CORPUS_ALLOWLIST = [
  '/',
  '/platform',
  '/solutions',
  '/solutions/banking-wealth',
  '/solutions/healthcare',
  '/solutions/legal-corporate',
  '/solutions/critical-operations',
  '/implementation',
  '/pricing',
  '/about',
  '/faq',
  '/developers',
  '/security-trust',
  '/trust',
  '/ai-data-use',
  '/security-reporting',
  '/contact',
];

// Explicitly excluded — retired/noindex, disallowed, or redirected routes.
export const CORPUS_EXCLUDED = [
  '/blog',      // robots: { index: false }, LegacyRetired
  '/careers',   // robots: { index: false }, LegacyRetired
  '/partners',  // LegacyRetired
  '/press',     // LegacyRetired
  '/updates',   // LegacyRetired
  '/login',     // robots disallow
  '/features',  // redirected → /#how-it-works
  '/compare',   // redirected → /contact
  '/verticals', // redirected → /contact
  '/acceptable-use', // legal utility only — not product knowledge
  '/terms',          // legal utility only
  '/privacy',        // legal utility only
  '/sms-terms',      // legal utility only
];

function buildAssuranceSection() {
  return ASSURANCE_STATUS_ITEMS
    .map(item => `• ${item.name}: ${item.status}. ${item.desc}`)
    .join('\n');
}

function buildFaqSection() {
  return FAQ_ITEMS
    .map(item => `Q: ${item.q}\nA: ${item.a}`)
    .join('\n\n');
}

function buildSupplementalSection() {
  const approved = SUPPLEMENTAL_KNOWLEDGE.filter(e => e.approved === true);
  if (approved.length === 0) return '';
  const entries = approved
    .map(e => `### ${e.title}\n${e.content}`)
    .join('\n\n');
  return `## SUPPLEMENTAL KNOWLEDGE BASE\n\nThe following entries extend the information above. Where any supplemental entry addresses the same topic as the canonical FAQ or assurance status sections, those sections take precedence.\n\n${entries}`;
}

export function buildCorpus() {
  return `
## WHAT FIELDCORE IS

FieldCore is authorization infrastructure for consequential institutional actions. It gives institutions a controlled way to evaluate whether a specific actor is authorized to perform a consequential action under the authority, policy, and context that govern it — before the action happens.

FieldCore answers: Is this specific actor authorized to perform this specific action against this specific resource, under the authority and institutional policy that govern the decision?

FieldCore evaluates authorization. It does not execute the underlying action. Institutional authority remains with the institution.

FieldCore is not workflow software, an IAM replacement, a signature platform, a legal-opinion engine, or a chatbot platform.

## HOW FIELDCORE DIFFERS FROM IAM

Identity systems answer "Who are you?" and control what systems an actor can access. FieldCore addresses a narrower, different question: whether that actor is authorized to perform this specific action against this specific resource under the authority, policy, and institutional context that govern the decision at that moment. FieldCore does not replace IAM. Identity remains where identity lives; systems of record remain where institutional data lives; execution remains in the systems that already perform the underlying action.

## HOW FIELDCORE WORKS — SIX-STAGE AUTHORIZATION PIPELINE

1. Intake — Receive and validate authority evidence submitted for a consequential action.
2. Extract — AI-assisted reading of the evidence document to produce candidate structured fields: named principal, scope, conditions, expiration, and related authority details.
3. Verify — An authenticated human verifier reviews the candidate extracted fields and confirms the structured authority data. AI does not verify. Only human-verified fields enter evaluation.
4. Canonicalize — Transform verified fields into a normalized, structured authority record.
5. Evaluate — Deterministic evaluation of the authorization question against the verified authority record, institutional policy, conditions, and request context. Same inputs produce the same output. No model inference at runtime.
6. Prove — Generate an explainable, preservable decision record with its authority basis, applicable conditions, and result.

"Review required" is a valid authorization result indicating that human review is needed before the action proceeds.

## AI PARTICIPATION

AI may assist during the Intake and Extract stages — reading evidence documents and producing candidate structured fields for human review. AI does not:
• Verify an Authority Instrument (verification is performed by an authenticated human with the appropriate verification capability and an active review assignment)
• Make an authorization decision (runtime evaluation is deterministic)
• Modify or summarize completed decision history
• Access institutional data outside the scope of the current evaluation request
• Train on customer data or decision history

## IMPLEMENTATION

Implementation begins with one authorization boundary: a specific actor, action, resource, authority, policy, and institutional responsibility governing a specific consequential decision. From there, institutions establish the authority model, evaluation context, system boundary, and representative cases before expanding scope.

Enterprise implementation sits around existing systems. Identity remains where identity lives. Systems of record remain where institutional data lives. Execution remains in the systems that already perform the underlying action.

## INDUSTRY APPLICATIONS

Banking & Wealth: Authorization for wire transfers, account changes, and financial actions governed by powers of attorney, trust instruments, and institutional policy. Specific authorization use cases: powers of attorney, trust administration, wire transfer authorization, account authority changes, and estate and inheritance actions. When a person claims authority through a power of attorney or trust instrument to take a financial action, FieldCore evaluates whether that authority — once human-verified — supports the specific action against the specific account. FieldCore ends at the authorization decision.

Healthcare: Authorization for medical decisions, access directives, and consequential clinical actions governed by care directives, guardianship instruments, and institutional protocol. Specific authorization use cases: healthcare proxies, guardianship authority, care directives, clinical access authorization, and consent instrument evaluation. When consequential clinical actions are requested on behalf of a patient under a healthcare proxy or guardianship order, FieldCore evaluates whether the documented authority supports the action. FieldCore evaluates authorization — it does not execute clinical decisions.

Legal & Corporate: Authorization for corporate resolutions, signing authority, and legal actions governed by organizational authority instruments and institutional policy. Specific authorization use cases: corporate resolutions, signing authority, procurement authorization, organizational policy evaluation, and multi-party approval workflows. A corporate resolution may grant signing authority; a procurement policy may define approval thresholds. FieldCore is not a legal-opinion engine.

Critical Operations: Authorization for high-consequence operational actions governed by institutional authority structures where an incorrect authorization decision carries irreversible consequences. Specific authorization use cases: high-consequence operational actions, multi-authority approval chains, institutional policy enforcement, audit-ready authorization records, and authority scope enforcement. FieldCore provides evidence intake, human-verified authority records, deterministic evaluation, and a complete decision record. Some operational contexts require authorization infrastructure because the consequences of an incorrect decision cannot be undone.

## COMMERCIAL MODEL / PRICING

FieldCore is designed as enterprise authorization infrastructure rather than generic per-seat software. Commercial terms are shaped around the authorization use case being introduced, institutional scope, evaluation activity, implementation requirements, and operating requirements. No dollar amounts, tiers, minimums, or per-evaluation pricing are publicly stated. For pricing specifics, contact FieldCore.

## DEVELOPER AND API ACCESS

FieldCore supports machine-to-machine authorization evaluation using machine credentials. External evaluation access is currently under controlled rollout and is not generally available. FieldCore does not currently present a self-service developer platform, public SDK, public sandbox, or generally available API documentation. Developers and institutional engineering teams should contact FieldCore.

## SECURITY AND TRUST

FieldCore is designed around explicit authorization security boundaries: institution boundary, human verification boundary, capability boundary, machine access boundary, and execution boundary.

Security and assurance should be evaluated from the controls that exist and the evidence that supports them — not from claims alone.

Current assurance status (from the shared authoritative source):
${buildAssuranceSection()}

FieldCore does not currently claim any external certification or attestation. The security architecture reflects product controls and authorization boundaries. It is not a substitute for independent compliance assessment.

## CONTACT

Contact page: /contact ("Discuss your authorization use case")
Security inquiries: security@getfieldcore.com
Privacy inquiries: privacy@getfieldcore.com

## FREQUENTLY ASKED QUESTIONS

${buildFaqSection()}

${buildSupplementalSection()}

## APPROVED SOURCE LINKS (suggest 1–2 per answer)

• What FieldCore is, how it works → /platform
• AI participation, data use → /ai-data-use
• Security, trust, assurance status → /security-trust
• Developer access, machine integration → /developers
• Implementation approach → /implementation
• Banking & Wealth → /solutions/banking-wealth
• Healthcare → /solutions/healthcare
• Legal & Corporate → /solutions/legal-corporate
• Critical Operations → /solutions/critical-operations
• All solutions → /solutions
• Pricing, commercial model → /pricing
• Contact / discuss use case → /contact
• Frequently asked questions → /faq
`.trim();
}
