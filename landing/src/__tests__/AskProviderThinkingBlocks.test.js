/**
 * callAnthropic — thinking-block content extraction.
 *
 * claude-haiku-5-5 returns a thinking block at index 0 ({type:"thinking"})
 * and the text answer at index 1 ({type:"text"}). These tests verify that
 * callAnthropic correctly finds the text block regardless of position, and
 * that the empty-reply retry fires exactly once when no text block is present.
 *
 * No real API calls: fetch is fully mocked for the duration of this file.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { callProvider } from '@/lib/askProvider';

function makeOkResponse(content) {
  return {
    ok: true,
    json: () => Promise.resolve({ content }),
    text: () => Promise.resolve(''),
  };
}

describe('callAnthropic — thinking-block content extraction', () => {
  beforeEach(() => {
    // Route through Anthropic; no OpenAI fallback.
    vi.stubEnv('ANTHROPIC_API_KEY', 'sk-test');
    vi.stubEnv('OPENAI_API_KEY', '');
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('1. [thinking, text] → returns text, 1 fetch call', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      makeOkResponse([
        { type: 'thinking', thinking: 'internal reasoning' },
        { type: 'text', text: 'The answer is yes.' },
      ])
    );

    const result = await callProvider({ system: 's', userMessage: 'q', history: [] });

    expect(result).toBe('The answer is yes.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('2. [text] only → returns text, 1 fetch call', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      makeOkResponse([
        { type: 'text', text: 'Direct answer.' },
      ])
    );

    const result = await callProvider({ system: 's', userMessage: 'q', history: [] });

    expect(result).toBe('Direct answer.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('3. [thinking, no-text] then valid [thinking, text] → retry text, 2 calls', async () => {
    const fetchMock = vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(makeOkResponse([
        { type: 'thinking', thinking: 'first pass, no conclusion yet' },
      ]))
      .mockResolvedValueOnce(makeOkResponse([
        { type: 'thinking', thinking: 'second pass' },
        { type: 'text', text: 'Retry answer.' },
      ]));

    const promise = callProvider({ system: 's', userMessage: 'q', history: [] });
    await vi.runAllTimersAsync();
    const result = await promise;

    expect(result).toBe('Retry answer.');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('4. No text block on both calls → returns empty string, 2 calls', async () => {
    const fetchMock = vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(makeOkResponse([
        { type: 'thinking', thinking: 'first pass' },
      ]))
      .mockResolvedValueOnce(makeOkResponse([
        { type: 'thinking', thinking: 'second pass, still nothing' },
      ]));

    const promise = callProvider({ system: 's', userMessage: 'q', history: [] });
    await vi.runAllTimersAsync();
    const result = await promise;

    expect(result).toBe('');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
