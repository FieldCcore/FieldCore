// Canonical FAQ data — single source of truth for Section 17 and /faq.
// Both places must consume this module. Do not duplicate.

export const FAQ_ITEMS = [
  {
    id: 'faq-01',
    num: '01',
    q: 'What is FieldCore?',
    a: 'FieldCore is authorization infrastructure for consequential institutional actions. It evaluates whether a specific actor is authorized to perform a specific action against a specific resource under the authority, policy, conditions, and request context that govern the decision.',
  },
  {
    id: 'faq-02',
    num: '02',
    q: 'How is FieldCore different from identity and access management?',
    a: "Identity systems establish who someone is and what systems they can access. FieldCore addresses a different question: whether that actor is authorized to perform this specific action against this specific resource under the authority and institutional policy that apply at that moment.",
  },
  {
    id: 'faq-03',
    num: '03',
    q: 'Does FieldCore replace our existing systems?',
    a: 'No. FieldCore is designed to sit around existing institutional systems rather than replace them. Identity remains where identity lives, systems of record remain where institutional data lives, and execution remains in the systems that already perform the underlying action.',
  },
  {
    id: 'faq-04',
    num: '04',
    q: 'Where does AI participate?',
    a: "AI can assist with reading authority evidence and producing candidate structured information. Verification remains with an authorized human reviewer, and runtime authorization evaluation is deterministic. AI does not become the institution's authority and does not make the authorization decision.",
  },
  {
    id: 'faq-05',
    num: '05',
    q: 'Who verifies authority?',
    a: 'Authority verification is performed by an authenticated human with the appropriate verification capability and an active review assignment. AI and automated processes can assist with extraction, but they do not verify an Authority Instrument.',
  },
  {
    id: 'faq-06',
    num: '06',
    q: 'What does FieldCore evaluate?',
    a: 'FieldCore evaluates the authorization question formed by the actor, action, resource, verified authority, institutional policy or conditions, and the surrounding request context. The result is an authorization decision that the institution can use within its existing workflow.',
  },
  {
    id: 'faq-07',
    num: '07',
    q: 'Does FieldCore execute the underlying action?',
    a: "No. FieldCore ends at the authorization decision. The institution's existing system remains responsible for executing the underlying business action, whether that action involves a financial transaction, institutional workflow, protected resource, or another consequential operation.",
  },
  {
    id: 'faq-08',
    num: '08',
    q: 'What happens to the decision afterward?',
    a: 'Completed authorization evaluations preserve the structured context and supporting evidence associated with the result. Historical decision evidence remains connected to the basis used for that completed evaluation rather than being rewritten.',
  },
  {
    id: 'faq-09',
    num: '09',
    q: 'How is FieldCore introduced into an institution?',
    a: 'Implementation begins with a defined authorization boundary: the actor, action, resource, authority, policy, and institutional responsibility surrounding a consequential decision. From there, the institution can establish the relevant authority model, evaluation context, system boundary, and representative cases before expanding the scope.',
  },
  {
    id: 'faq-10',
    num: '10',
    q: 'How is FieldCore priced?',
    a: 'FieldCore is designed as enterprise authorization infrastructure rather than generic per-seat software. Commercial terms are shaped around the authorization use cases being introduced, institutional scope, evaluation activity, implementation requirements, and operating requirements.',
  },
  {
    id: 'faq-11',
    num: '11',
    q: 'Can developers integrate with FieldCore?',
    a: 'FieldCore supports machine-to-machine authorization evaluation using machine credentials. External evaluation access is currently under controlled rollout and is not generally available.',
  },
  {
    id: 'faq-12',
    num: '12',
    q: 'What certifications or compliance attestations does FieldCore currently hold?',
    // "FieldCore describes" (not "described on this page") so the answer reads
    // correctly on both the landing page section and the standalone /faq route.
    a: 'FieldCore does not currently claim any external certification or attestation. The security architecture FieldCore describes reflects product controls and authorization boundaries. It is not a substitute for independent compliance assessment or certification.',
  },
];
