/**
 * Ask About FieldCore — contextual, grounded answers tests.
 *
 * Covers:
 *  1.  Legal industry signal detected from law firm question
 *  2.  Banking industry signal detected from power of attorney / bank question
 *  3.  Healthcare industry signal detected from hospital question
 *  4.  Operations industry signal detected from critical operations question
 *  5.  Mock: legal industry answer for law firm question
 *  6.  Mock: banking industry answer for bank question
 *  7.  Mock: healthcare industry answer for hospital question
 *  8.  Mock: operations industry answer for critical operations question
 *  9.  Named-org question — org not described as customer or partner
 * 10.  Validator: detectInventedIntegration blocks invented integrations
 * 11.  Validator: detectOrganizationRelationshipClaim blocks org relationship claims
 * 12.  Validator: detectLegalOpinionClaim blocks legal opinion claims, allows negations
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { detectIndustrySignal } from '@/lib/askRetriever';
import { callMockProvider } from '@/lib/askProviderMock';
import {
  validateAnswer,
  detectInventedIntegration,
  detectOrganizationRelationshipClaim,
  detectLegalOpinionClaim,
} from '@/lib/askValidator';

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

// ─────────────────────────────────────────────────────────────────────────────
// 1 — Legal industry signal from law firm question
// ─────────────────────────────────────────────────────────────────────────────

describe('1 — Legal industry signal from law firm question', () => {
  it('detects legal signal from "law firm"', () => {
    const signal = detectIndustrySignal('How would FieldCore work in my law firm?');
    expect(signal).not.toBeNull();
    expect(signal.industry).toBe('legal');
  });

  it('legal signal page href is /solutions/legal-corporate', () => {
    const signal = detectIndustrySignal('I own a law firm. How does FieldCore apply?');
    expect(signal?.page?.href).toBe('/solutions/legal-corporate');
  });

  it('detects legal from "attorney"', () => {
    expect(detectIndustrySignal('We are attorneys handling corporate resolutions')?.industry).toBe('legal');
  });

  it('detects legal from "signing authority"', () => {
    expect(detectIndustrySignal('Who has signing authority for this contract?')?.industry).toBe('legal');
  });

  it('returns null for general FieldCore question with no industry signal', () => {
    expect(detectIndustrySignal('What does FieldCore actually do?')).toBeNull();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2 — Banking industry signal from bank / power of attorney question
// ─────────────────────────────────────────────────────────────────────────────

describe('2 — Banking industry signal from bank question', () => {
  it('detects banking from "bank"', () => {
    expect(detectIndustrySignal('Our bank processes power of attorney requests')?.industry).toBe('banking');
  });

  it('banking signal page href is /solutions/banking-wealth', () => {
    const signal = detectIndustrySignal('wire transfer authorization at a bank');
    expect(signal?.page?.href).toBe('/solutions/banking-wealth');
  });

  it('detects banking from "trust administration"', () => {
    expect(detectIndustrySignal('We handle trust administration for clients')?.industry).toBe('banking');
  });

  it('detects banking from "power of attorney"', () => {
    expect(detectIndustrySignal('How does FieldCore handle power of attorney submissions?')?.industry).toBe('banking');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3 — Healthcare industry signal from hospital question
// ─────────────────────────────────────────────────────────────────────────────

describe('3 — Healthcare industry signal from hospital question', () => {
  it('detects healthcare from "hospital"', () => {
    expect(detectIndustrySignal('We are a hospital handling healthcare proxy authorizations')?.industry).toBe('healthcare');
  });

  it('detects healthcare from "healthcare proxy"', () => {
    expect(detectIndustrySignal('healthcare proxy authorization question')?.industry).toBe('healthcare');
  });

  it('healthcare signal page href is /solutions/healthcare', () => {
    const signal = detectIndustrySignal('hospital authorization for patient care decisions');
    expect(signal?.page?.href).toBe('/solutions/healthcare');
  });

  it('detects healthcare from "guardianship"', () => {
    expect(detectIndustrySignal('guardianship order for patient access')?.industry).toBe('healthcare');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4 — Operations industry signal from critical operations question
// ─────────────────────────────────────────────────────────────────────────────

describe('4 — Operations industry signal from critical operations question', () => {
  it('detects operations from "critical operations"', () => {
    expect(detectIndustrySignal('We handle critical operations with multi-authority approval')?.industry).toBe('operations');
  });

  it('detects operations from "cannot be undone"', () => {
    expect(detectIndustrySignal('actions that cannot be undone require careful authorization')?.industry).toBe('operations');
  });

  it('detects operations from "multi-authority"', () => {
    expect(detectIndustrySignal('our process requires multi-authority approval chains')?.industry).toBe('operations');
  });

  it('operations signal page href is /solutions/critical-operations', () => {
    const signal = detectIndustrySignal('critical operations authorization infrastructure');
    expect(signal?.page?.href).toBe('/solutions/critical-operations');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5 — Mock: legal industry answer for law firm question
// ─────────────────────────────────────────────────────────────────────────────

describe('5 — Mock: legal industry answer for law firm question', () => {
  beforeEach(() => { vi.stubEnv('NODE_ENV', 'development'); });

  it('returns a non-empty string answer', async () => {
    const raw = await callMockProvider({ userMessage: 'How would FieldCore work in my law firm?' });
    const { answer } = JSON.parse(raw);
    expect(typeof answer).toBe('string');
    expect(answer.trim().length).toBeGreaterThan(0);
  });

  it('answer passes validateAnswer()', async () => {
    const raw = await callMockProvider({ userMessage: 'How would FieldCore work in my law firm?' });
    const { answer } = JSON.parse(raw);
    expect(validateAnswer(answer).valid).toBe(true);
  });

  it('sources include /solutions/legal-corporate', async () => {
    const raw = await callMockProvider({ userMessage: 'How would FieldCore work in my law firm?' });
    const { sources } = JSON.parse(raw);
    expect(Array.isArray(sources)).toBe(true);
    expect(sources.some(s => s.href === '/solutions/legal-corporate')).toBe(true);
  });

  it('answer references legal-context authorization use cases from corpus', async () => {
    const raw = await callMockProvider({ userMessage: 'How would FieldCore work in my law firm?' });
    const { answer } = JSON.parse(raw);
    const lower = answer.toLowerCase();
    const legalTerms = ['corporate resolution', 'signing authority', 'procurement', 'legal'];
    expect(legalTerms.some(t => lower.includes(t))).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6 — Mock: banking industry answer for bank question
// ─────────────────────────────────────────────────────────────────────────────

describe('6 — Mock: banking industry answer for bank question', () => {
  beforeEach(() => { vi.stubEnv('NODE_ENV', 'development'); });

  it('answer passes validateAnswer()', async () => {
    const raw = await callMockProvider({ userMessage: 'Our bank processes power of attorney requests' });
    const { answer } = JSON.parse(raw);
    expect(validateAnswer(answer).valid).toBe(true);
  });

  it('sources include /solutions/banking-wealth', async () => {
    const raw = await callMockProvider({ userMessage: 'Our bank processes power of attorney requests' });
    const { sources } = JSON.parse(raw);
    expect(sources.some(s => s.href === '/solutions/banking-wealth')).toBe(true);
  });

  it('answer references banking use cases from corpus', async () => {
    const raw = await callMockProvider({ userMessage: 'Our bank processes power of attorney requests' });
    const { answer } = JSON.parse(raw);
    const lower = answer.toLowerCase();
    const bankingTerms = ['power of attorney', 'trust', 'wire transfer', 'financial', 'banking'];
    expect(bankingTerms.some(t => lower.includes(t))).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7 — Mock: healthcare industry answer for hospital question
// ─────────────────────────────────────────────────────────────────────────────

describe('7 — Mock: healthcare industry answer for hospital question', () => {
  beforeEach(() => { vi.stubEnv('NODE_ENV', 'development'); });

  it('answer passes validateAnswer()', async () => {
    const raw = await callMockProvider({ userMessage: 'We are a hospital handling healthcare proxy authorization' });
    const { answer } = JSON.parse(raw);
    expect(validateAnswer(answer).valid).toBe(true);
  });

  it('sources include /solutions/healthcare', async () => {
    const raw = await callMockProvider({ userMessage: 'We are a hospital handling healthcare proxy authorization' });
    const { sources } = JSON.parse(raw);
    expect(sources.some(s => s.href === '/solutions/healthcare')).toBe(true);
  });

  it('answer references healthcare use cases from corpus', async () => {
    const raw = await callMockProvider({ userMessage: 'We are a hospital handling healthcare proxy authorization' });
    const { answer } = JSON.parse(raw);
    const lower = answer.toLowerCase();
    const healthTerms = ['healthcare proxy', 'guardianship', 'care directive', 'patient', 'clinical'];
    expect(healthTerms.some(t => lower.includes(t))).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8 — Mock: operations industry answer for critical operations question
// ─────────────────────────────────────────────────────────────────────────────

describe('8 — Mock: operations industry answer for critical operations question', () => {
  beforeEach(() => { vi.stubEnv('NODE_ENV', 'development'); });

  it('answer passes validateAnswer()', async () => {
    const raw = await callMockProvider({ userMessage: 'We handle critical operations that cannot be undone' });
    const { answer } = JSON.parse(raw);
    expect(validateAnswer(answer).valid).toBe(true);
  });

  it('sources include /solutions/critical-operations', async () => {
    const raw = await callMockProvider({ userMessage: 'We handle critical operations that cannot be undone' });
    const { sources } = JSON.parse(raw);
    expect(sources.some(s => s.href === '/solutions/critical-operations')).toBe(true);
  });

  it('answer references operations use cases from corpus', async () => {
    const raw = await callMockProvider({ userMessage: 'We handle critical operations that cannot be undone' });
    const { answer } = JSON.parse(raw);
    const lower = answer.toLowerCase();
    const opsTerms = ['high-consequence', 'cannot be undone', 'multi-authority', 'decision record', 'audit'];
    expect(opsTerms.some(t => lower.includes(t))).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9 — Named-org question: org not described as customer or partner
// ─────────────────────────────────────────────────────────────────────────────

describe('9 — Named-org question: org not described as customer or partner', () => {
  beforeEach(() => { vi.stubEnv('NODE_ENV', 'development'); });

  it('answer does not contain the visitor org name', async () => {
    const raw = await callMockProvider({
      userMessage: 'How would FieldCore work in my law firm I own, Wooster Law?',
    });
    const { answer } = JSON.parse(raw);
    expect(answer).not.toMatch(/wooster law/i);
  });

  it('answer passes validateAnswer()', async () => {
    const raw = await callMockProvider({
      userMessage: 'How would FieldCore work in my law firm I own, Wooster Law?',
    });
    const { answer } = JSON.parse(raw);
    expect(validateAnswer(answer).valid).toBe(true);
  });

  it('answer does not contain an org-relationship claim', async () => {
    const raw = await callMockProvider({
      userMessage: 'How would FieldCore work in my law firm I own, Wooster Law?',
    });
    const { answer } = JSON.parse(raw);
    expect(detectOrganizationRelationshipClaim(answer)).toBe(false);
  });

  it('sources include /solutions/legal-corporate (law firm context preserved)', async () => {
    const raw = await callMockProvider({
      userMessage: 'How would FieldCore work in my law firm I own, Wooster Law?',
    });
    const { sources } = JSON.parse(raw);
    expect(sources.some(s => s.href === '/solutions/legal-corporate')).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 10 — Validator: detectInventedIntegration
// ─────────────────────────────────────────────────────────────────────────────

describe('10 — Validator: detectInventedIntegration', () => {
  it('flags "FieldCore integrates with Salesforce"', () => {
    expect(detectInventedIntegration('FieldCore integrates with Salesforce to manage approvals')).toBe(true);
  });

  it('flags "FieldCore integrates with your practice management software"', () => {
    expect(detectInventedIntegration('FieldCore integrates with your practice management software')).toBe(true);
  });

  it('flags "FieldCore integrates with Clio"', () => {
    expect(detectInventedIntegration('FieldCore integrates with Clio so law firms can automate workflows')).toBe(true);
  });

  it('allows "FieldCore integrates with existing systems"', () => {
    expect(detectInventedIntegration('FieldCore integrates with existing systems')).toBe(false);
  });

  it('allows "FieldCore sits around existing institutional systems"', () => {
    expect(detectInventedIntegration('FieldCore sits around existing institutional systems')).toBe(false);
  });

  it('validateAnswer rejects answer with invented integration claim', () => {
    const answer = 'FieldCore integrates with Clio so that law firms can automate their document workflows.';
    const result = validateAnswer(answer);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('invented-integration');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 11 — Validator: detectOrganizationRelationshipClaim
// ─────────────────────────────────────────────────────────────────────────────

describe('11 — Validator: detectOrganizationRelationshipClaim', () => {
  it('flags "Wooster Law is a FieldCore customer"', () => {
    expect(detectOrganizationRelationshipClaim('Wooster Law is a FieldCore customer')).toBe(true);
  });

  it('flags "FieldCore partner"', () => {
    expect(detectOrganizationRelationshipClaim('As a FieldCore partner, Wooster Law can access...')).toBe(true);
  });

  it('flags "FieldCore client"', () => {
    expect(detectOrganizationRelationshipClaim('Your firm would be a FieldCore client.')).toBe(true);
  });

  it('flags "FieldCore prospect"', () => {
    expect(detectOrganizationRelationshipClaim('Wooster Law is a FieldCore prospect.')).toBe(true);
  });

  it('allows "FieldCore evaluates authorization for legal institutions"', () => {
    expect(detectOrganizationRelationshipClaim('FieldCore evaluates authorization for legal institutions')).toBe(false);
  });

  it('allows "FieldCore addresses the authorization boundary for law firms"', () => {
    expect(detectOrganizationRelationshipClaim('FieldCore addresses the authorization boundary for law firms')).toBe(false);
  });

  it('validateAnswer rejects answer with org-relationship claim', () => {
    const answer = 'Wooster Law is a FieldCore customer and uses the platform for signing authority decisions.';
    const result = validateAnswer(answer);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('organization-relationship-claim');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 12 — Validator: detectLegalOpinionClaim
// ─────────────────────────────────────────────────────────────────────────────

describe('12 — Validator: detectLegalOpinionClaim', () => {
  it('flags "FieldCore provides a legal opinion on document validity"', () => {
    expect(detectLegalOpinionClaim('FieldCore provides a legal opinion on the validity of the corporate resolution')).toBe(true);
  });

  it('flags "FieldCore offers legal advice on signing authority"', () => {
    expect(detectLegalOpinionClaim('FieldCore offers legal advice on whether the signing authority is valid')).toBe(true);
  });

  it('allows "FieldCore is not a legal-opinion engine"', () => {
    expect(detectLegalOpinionClaim('FieldCore is not a legal-opinion engine')).toBe(false);
  });

  it('allows "FieldCore does not provide legal opinions"', () => {
    expect(detectLegalOpinionClaim('FieldCore does not provide legal opinions')).toBe(false);
  });

  it('allows "FieldCore evaluates authorization — it is not a legal-opinion engine"', () => {
    expect(detectLegalOpinionClaim('FieldCore evaluates authorization — it is not a legal-opinion engine')).toBe(false);
  });

  it('allows "FieldCore does not give legal advice"', () => {
    expect(detectLegalOpinionClaim('FieldCore evaluates authorization. It does not give legal advice.')).toBe(false);
  });

  it('validateAnswer rejects answer with legal opinion claim', () => {
    const answer = 'FieldCore provides a legal opinion on whether your corporate resolution grants signing authority.';
    const result = validateAnswer(answer);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('legal-opinion-claim');
  });
});
