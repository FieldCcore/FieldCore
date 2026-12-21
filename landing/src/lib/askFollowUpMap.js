// Ask About FieldCore — approved follow-up chip map.
//
// RULES:
//  1. Every question must resolve to a grounded (non-fallback) answer from the corpus.
//  2. Never add a question the corpus cannot answer.
//  3. selectChips() returns questions the approved map defines only — never invented.

export const FOLLOW_UP_MAP = {
  'what-fieldcore-is': [
    'How is FieldCore different from IAM?',
    'What kinds of decisions does FieldCore evaluate?',
    'What does an authorization boundary consist of?',
  ],
  'pipeline': [
    'What are the six stages of FieldCore\'s authorization pipeline?',
    'What does "Review required" mean as an authorization result?',
    'What does FieldCore produce as output?',
  ],
  'ai-role': [
    'Where does AI participate in the FieldCore process?',
    'Does AI make authorization decisions in FieldCore?',
    'Can AI verify an authority instrument?',
  ],
  'human-verification': [
    'What does the Verify stage involve?',
    'Who performs verification in FieldCore?',
    'Why must a human verify the authority instrument?',
  ],
  'evaluation': [
    'Is FieldCore\'s evaluation deterministic?',
    'What does "Review required" mean as an authorization result?',
    'What inputs does FieldCore use to evaluate authorization?',
  ],
  'execution-boundary': [
    'What happens after FieldCore evaluates a request?',
    'Does FieldCore execute the underlying action?',
    'What stays in the institution\'s existing systems?',
  ],
  'decision-evidence': [
    'What is a FieldCore decision record?',
    'What does the decision record include?',
    'How does the decision record support institutional accountability?',
  ],
  'implementation': [
    'How would implementation start?',
    'How does FieldCore fit with existing systems?',
    'What is an authorization boundary in implementation terms?',
  ],
  'commercial': [
    'How is FieldCore priced?',
    'How do commercial terms work?',
    'What are FieldCore\'s commercial terms?',
  ],
  'security-assurance': [
    'What security boundaries does FieldCore define?',
    'What is FieldCore\'s current assurance status?',
    'Does AI access institutional data outside the current request?',
  ],
  'developers': [
    'Is there a FieldCore API?',
    'Is developer access currently available?',
    'How does machine-to-machine authorization evaluation work?',
  ],
  'identity-vs-authority': [
    'What does FieldCore evaluate after identity is established?',
    'How does FieldCore handle authority claimed on behalf of someone else?',
    'What is the difference between verification and evaluation in FieldCore?',
  ],
  'legal': [
    'What authorization decisions apply to legal and corporate institutions?',
    'How would implementation start for a law firm?',
    'What is FieldCore\'s role in multi-party approval workflows?',
  ],
  'banking': [
    'How would FieldCore handle a power of attorney submission?',
    'How does FieldCore handle wire transfer authorization?',
    'How would implementation start for a banking institution?',
  ],
  'healthcare': [
    'How would FieldCore handle a healthcare proxy authorization?',
    'How does FieldCore apply to care directives?',
    'How would implementation start for a healthcare institution?',
  ],
  'operations': [
    'What makes critical operations a FieldCore use case?',
    'How does FieldCore handle multi-authority approval chains?',
    'What does the decision record include for high-consequence actions?',
  ],
};

// Shown after pleasantries, scope redirects, and hard fallbacks.
export const STARTER_CHIPS = [
  'What does FieldCore actually do?',
  'How is FieldCore different from IAM?',
  'Where does AI participate?',
  'How would FieldCore fit into our existing systems?',
];

// Industry → primary topic(s)
const INDUSTRY_TOPICS = {
  legal:      ['legal',     'execution-boundary', 'human-verification'],
  banking:    ['banking',   'execution-boundary', 'identity-vs-authority'],
  healthcare: ['healthcare','execution-boundary', 'human-verification'],
  operations: ['operations','decision-evidence',  'execution-boundary'],
};

// Default topics when no industry is detected
const DEFAULT_TOPICS = ['pipeline', 'ai-role', 'execution-boundary', 'implementation'];

/**
 * Returns at most `topN` follow-up chip questions.
 *
 * @param {object|null} signal       - Industry signal from detectIndustrySignal(), or null
 * @param {string[]} asked           - Questions already asked in this conversation
 * @param {boolean} identityMix      - True if the last answer addressed identity vs authority
 * @param {number} topN              - Maximum chips to return (default 3)
 * @param {string|null} topicOverride - When set, prepends this topic so its chips surface first
 */
export function selectChips(signal, asked = [], identityMix = false, topN = 3, topicOverride = null) {
  const askedSet = new Set(asked.map(q => q.trim().toLowerCase()));

  const baseTopics = signal
    ? (identityMix
      ? ['identity-vs-authority', ...INDUSTRY_TOPICS[signal.industry] ?? DEFAULT_TOPICS]
      : INDUSTRY_TOPICS[signal.industry] ?? DEFAULT_TOPICS)
    : (identityMix ? ['identity-vs-authority', ...DEFAULT_TOPICS] : DEFAULT_TOPICS);

  const topics = topicOverride
    ? [topicOverride, ...baseTopics.filter(t => t !== topicOverride)]
    : baseTopics;

  const seen = new Set();
  const chips = [];

  for (const topic of topics) {
    if (chips.length >= topN) break;
    const pool = FOLLOW_UP_MAP[topic] ?? [];
    for (const q of pool) {
      if (chips.length >= topN) break;
      if (!askedSet.has(q.toLowerCase()) && !seen.has(q)) {
        chips.push(q);
        seen.add(q);
      }
    }
  }

  return chips;
}
