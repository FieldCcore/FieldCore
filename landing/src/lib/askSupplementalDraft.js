// Ask About FieldCore — DRAFT supplemental knowledge. NOT published to live corpus.
//
// approved: false on every entry — buildCorpus() must never include content from here.
// For internal owner review only. Do NOT import this file into route.js, askCorpus.js,
// or any production path. Each entry must be individually reviewed and promoted with
// approved: true before any corpus use.
//
// Content is built from approved, already-public concepts only. All statements use
// conditional phrasing. No invented capabilities, integrations, customers, or pricing.

export const SUPPLEMENTAL_DRAFT = [
  // ── Legal & Corporate ───────────────────────────────────────────────────────

  {
    id: 'draft-legal-signing-authority',
    approved: false,
    industry: 'legal',
    scenario: 'Corporate resolution and signing authority',
    text: 'If a legal or corporate institution needs to evaluate whether a specific person is authorized to execute a contract under a corporate resolution, FieldCore addresses that authorization boundary. The institution submits the corporate resolution as authority evidence. FieldCore extracts and human-verifies the granted authority, then evaluates the authorization question deterministically. FieldCore does not provide a legal opinion on the resolution itself.',
  },
  {
    id: 'draft-legal-procurement',
    approved: false,
    industry: 'legal',
    scenario: 'Procurement authorization threshold',
    text: 'If an enterprise procurement policy defines approval thresholds for expenditures, FieldCore can evaluate whether a specific actor is authorized to approve a specific procurement under the policy. The institution canonicalizes its procurement authority structure; FieldCore evaluates the authorization question deterministically against that structure.',
  },
  {
    id: 'draft-legal-multiparty',
    approved: false,
    industry: 'legal',
    scenario: 'Multi-party approval workflow',
    text: 'Institutional actions requiring approval from multiple named authorities can be structured as sequential authorization evaluations in FieldCore. Each authority is evaluated separately and a decision record is generated for each step. FieldCore evaluates each authorization decision as presented — it does not coordinate the workflow itself.',
  },

  // ── Banking & Wealth ────────────────────────────────────────────────────────

  {
    id: 'draft-banking-poa-wire',
    approved: false,
    industry: 'banking',
    scenario: 'Power of attorney and wire transfer',
    text: 'If an agent presents a power of attorney to authorize a wire transfer on behalf of a principal, FieldCore evaluates whether the instrument — once human-verified — grants the requested authority over the relevant account and covers the requested action. FieldCore ends at the authorization decision; the institution\'s systems execute the transfer.',
  },
  {
    id: 'draft-banking-trust',
    approved: false,
    industry: 'banking',
    scenario: 'Trust administration and account access',
    text: 'When a trustee requests access to or control over a trust account, FieldCore evaluates whether the trust instrument — once human-verified — authorizes the specific action. FieldCore evaluates the authorization question; the institution\'s systems retain execution responsibility.',
  },
  {
    id: 'draft-banking-estate',
    approved: false,
    industry: 'banking',
    scenario: 'Estate and inheritance authority',
    text: 'Estate and inheritance actions often require an authorized representative — such as an executor — to act on behalf of a deceased account holder. FieldCore can evaluate whether the presented authority instrument supports the requested action against the relevant account. FieldCore evaluates authorization; legal validity of the instrument remains a matter for legal review.',
  },

  // ── Healthcare ──────────────────────────────────────────────────────────────

  {
    id: 'draft-healthcare-proxy',
    approved: false,
    industry: 'healthcare',
    scenario: 'Healthcare proxy and medical decisions',
    text: 'If a healthcare proxy presents authority to make medical decisions on behalf of a patient, FieldCore evaluates whether the proxy instrument — once human-verified — authorizes the specific clinical action. FieldCore evaluates authorization; clinical judgment remains with the treating institution.',
  },
  {
    id: 'draft-healthcare-guardianship',
    approved: false,
    industry: 'healthcare',
    scenario: 'Guardianship and patient access',
    text: 'When a guardian seeks access to or authority over decisions for a patient, FieldCore evaluates whether the guardianship order supports the requested action. The institution submits the order as authority evidence; FieldCore extracts, human-verifies, and evaluates deterministically.',
  },
  {
    id: 'draft-healthcare-care-directive',
    approved: false,
    industry: 'healthcare',
    scenario: 'Care directive evaluation',
    text: 'If a care directive governs the conditions under which specific clinical actions may be authorized, FieldCore can evaluate whether the conditions stated in the directive — once verified — are met by the current request context. FieldCore evaluates authorization against the directive; clinical execution remains with the institution.',
  },

  // ── Critical Operations ─────────────────────────────────────────────────────

  {
    id: 'draft-ops-multiauthority',
    approved: false,
    industry: 'operations',
    scenario: 'Multi-authority approval for high-consequence action',
    text: 'Some operational contexts require multiple named authorities to approve an action before it can proceed. FieldCore evaluates each authorization step against the verified authority record and institutional policy, generates a decision record for each step, and produces an audit-ready combined record. FieldCore does not execute the operational action.',
  },
  {
    id: 'draft-ops-scope-enforcement',
    approved: false,
    industry: 'operations',
    scenario: 'Authority scope enforcement',
    text: 'If an operational policy defines authority scope — who is authorized to approve which actions under which conditions — FieldCore evaluates whether a specific actor\'s authority covers the specific requested action. Scope enforcement is deterministic: same inputs produce the same output.',
  },
];
