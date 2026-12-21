// Ask About FieldCore — approved supplemental knowledge base.
//
// Owner has explicitly approved all entries below for public use (approved: true).
// Any FUTURE supplemental entry must default to approved: false until individually
// reviewed and explicitly set to approved: true.
//
// Schema: { id, topic, title, content, link, approved }
//
// This file IS safe to import into askCorpus.js and production paths.
// Companion file askSupplementalDraft.js holds unreviewed industry-scenario
// entries and MUST NOT be imported into any production path.

export const SUPPLEMENTAL_KNOWLEDGE = [
  // ── Glossary ─────────────────────────────────────────────────────────────────

  {
    id: 'kb-glossary',
    topic: 'glossary',
    title: 'Core glossary',
    content: `Actor: the person or system requesting to take an action.
Action: the specific consequential operation being requested.
Resource: what the action is performed on or against.
Authority instrument: the document or record that grants authority, such as a power of attorney, corporate resolution, or delegation.
Verified authority: an authority instrument whose relevant terms a human reviewer has confirmed. Only verified authority is used in evaluation.
Policy and conditions: the institution's rules and limits that apply to the action.
Request context: the details of the specific request at the moment it is made.
Decision evidence: the preserved record of what an evaluation was based on.`,
    link: '/platform',
    approved: true,
  },

  // ── Evaluation mechanics ──────────────────────────────────────────────────────

  {
    id: 'kb-evaluation-how',
    topic: 'evaluation',
    title: 'How an evaluation works',
    content: `An existing institutional system asks FieldCore whether a specific actor is authorized to perform a specific action against a specific resource. FieldCore evaluates that question against verified authority, institutional policy and conditions, and the request context, using deterministic rules. It returns an authorization result to the requesting system. The institution's existing system then decides how to proceed and executes the action; FieldCore does not execute it.`,
    link: '/platform',
    approved: true,
  },

  {
    id: 'kb-evaluation-outcomes',
    topic: 'evaluation',
    title: 'Evaluation outcomes',
    content: `An evaluation can produce one of four results:
- Authorized: the verified authority and applicable conditions support the action.
- Not authorized: they do not.
- Insufficient information: the request lacks details needed to evaluate it; for example, a condition depends on information that was not provided.
- Review required: the situation needs institutional human review before proceeding.
"Review required" and "Insufficient information" are valid, trustworthy outcomes, not errors.`,
    link: '/platform',
    approved: true,
  },

  // ── Authority lifecycle ───────────────────────────────────────────────────────

  {
    id: 'kb-authority-establishment',
    topic: 'authority',
    title: 'How authority is established',
    content: `Authority starts as source evidence, such as an uploaded document. AI may assist by reading it and extracting candidate information. Candidate information is never treated as verified authority. A human reviewer examines it and either verifies or rejects it. Only an authenticated human with the verification capability and an active review assignment can verify. AI and automated processes cannot verify authority.`,
    link: '/security-trust',
    approved: true,
  },

  {
    id: 'kb-review-assignments',
    topic: 'authority',
    title: 'Review assignments',
    content: `Authority review work is assigned, and reviewers claim cases before working on them. Verification and authorization evaluation are separate capabilities, so institutions can assign them to different people rather than giving everyone the same authority.`,
    link: '/security-trust',
    approved: true,
  },

  {
    id: 'kb-authority-over-time',
    topic: 'authority',
    title: 'Authority over time',
    content: `Verified authority can later change: it can be revoked, expire, or be superseded by newer authority. A completed evaluation reflects the authority that applied when it was made, and its decision evidence is preserved rather than rewritten. A past result is not automatically today's answer; a current decision requires a new evaluation against current authority.`,
    link: '/security-trust',
    approved: true,
  },

  // ── AI participation ──────────────────────────────────────────────────────────

  {
    id: 'kb-ai-role',
    topic: 'ai',
    title: 'What AI does and does not do',
    content: `AI may help read documents and extract candidate information. AI does not verify authority, does not make or decide the authorization result, does not execute actions, and does not give legal opinions. Runtime authorization evaluation is deterministic: the same verified authority, policy, and request context produce the same result.`,
    link: '/ai-data-use',
    approved: true,
  },

  {
    id: 'kb-ai-misread',
    topic: 'ai',
    title: 'What if the AI misreads a document?',
    content: `AI output is only ever candidate information. A human reviewer must verify authority before it can be used in any evaluation. If extracted information is wrong or unclear, it is not verified, and evaluations do not rely on it.`,
    link: '/ai-data-use',
    approved: true,
  },

  // ── Platform boundaries ───────────────────────────────────────────────────────

  {
    id: 'kb-execution-boundary',
    topic: 'platform',
    title: 'Execution boundary',
    content: `FieldCore evaluates authorization. The institution's existing systems remain responsible for executing the underlying action, such as moving funds, signing, or changing records. FieldCore does not replace identity systems, systems of record, or execution systems.`,
    link: '/platform',
    approved: true,
  },

  {
    id: 'kb-vs-iam',
    topic: 'platform',
    title: 'Isn\'t this just identity and access management?',
    content: `Identity systems establish who someone is and what systems they can access. FieldCore addresses a different question: whether that person is authorized to perform this specific consequential action against this specific resource, under the authority and policy that apply at that moment. The two work together; FieldCore does not replace identity systems.`,
    link: '/faq',
    approved: true,
  },

  {
    id: 'kb-build-in-house',
    topic: 'platform',
    title: 'Why not build this in-house?',
    content: `Institutions can build authorization logic themselves. FieldCore's approach is a dedicated layer that keeps evidence, human verification, deterministic evaluation, and decision evidence explicit and separate, rather than scattering authority checks across documents, people, and individual applications.`,
    link: '/platform',
    approved: true,
  },

  // ── Developers and implementation ─────────────────────────────────────────────

  {
    id: 'kb-machine-access',
    topic: 'developers',
    title: 'Machine access',
    content: `FieldCore has an external authorization evaluation interface that authenticates using machine credentials. External evaluation access is under controlled rollout and is not generally available. FieldCore does not currently offer a self-service developer platform, public SDK, public sandbox, or generally available API documentation.`,
    link: '/developers',
    approved: true,
  },

  {
    id: 'kb-getting-started',
    topic: 'implementation',
    title: 'Getting started',
    content: `Implementation begins with one defined authorization boundary: a specific consequential action, the actors involved, the resource, the authority instruments the institution relies on, and the applicable policy. From there, authority verification and evaluation are introduced for that use case before scope expands. Engagements are scoped institutionally. Discuss your authorization use case to begin.`,
    link: '/implementation',
    approved: true,
  },

  // ── Illustrative scenarios ────────────────────────────────────────────────────

  {
    id: 'kb-scenario-legal',
    topic: 'legal',
    title: 'Scenario (illustrative): Legal',
    content: `For example, a firm could use FieldCore to evaluate whether a specific person is authorized to take a consequential action on a client's or the firm's behalf, based on verified authority (such as a delegation or signing authority) and the firm's policies. FieldCore does not provide legal opinions or determine document validity, and the firm's systems execute the action.`,
    link: '/solutions/legal-corporate',
    approved: true,
  },

  {
    id: 'kb-scenario-banking',
    topic: 'banking',
    title: 'Scenario (illustrative): Banking & wealth',
    content: `For example, when someone requests a significant transaction on behalf of an account holder under a power of attorney, FieldCore could evaluate whether that person's verified authority, and the institution's policy and conditions, support that specific request. The bank's systems execute or decline the transaction.`,
    link: '/solutions/banking-wealth',
    approved: true,
  },

  {
    id: 'kb-scenario-healthcare',
    topic: 'healthcare',
    title: 'Scenario (illustrative): Healthcare',
    content: `For example, when an authorized representative seeks to act for a patient who cannot act for themselves, FieldCore could evaluate whether the representative's verified authority supports that specific action. FieldCore does not make medical decisions, and the institution's systems execute the action.`,
    link: '/solutions/healthcare',
    approved: true,
  },

  {
    id: 'kb-scenario-operations',
    topic: 'operations',
    title: 'Scenario (illustrative): Critical operations',
    content: `For example, before a high-consequence operational action is carried out, FieldCore could evaluate whether the requesting person holds verified authority for that action under the applicable conditions. Execution stays in the operational systems.`,
    link: '/solutions/critical-operations',
    approved: true,
  },

  // ── Assurance and claims ──────────────────────────────────────────────────────

  {
    id: 'kb-no-current-claims',
    topic: 'assurance',
    title: 'What FieldCore does not currently claim',
    content: `FieldCore does not currently claim any external certification or attestation. Assurance initiatives are listed on the Security & Trust page with their current status. FieldCore does not publish customer names or public pricing figures; specific commercial terms are discussed during an engagement.`,
    link: '/security-trust',
    approved: true,
  },
];
