'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';
import { THINKING_MIN_MS, THINKING_MIN_SHORT_MS, REVEAL_MAX_MS, REVEAL_MS_PER_WORD } from '@/lib/askPacingConfig';

const SUGGESTED_QUESTIONS = [
  'What does FieldCore actually do?',
  'How is FieldCore different from IAM?',
  'Where does AI participate?',
  'How would FieldCore fit into our existing systems?',
];

const MAX_INPUT = 500;
const MAX_HISTORY_MESSAGES = 6; // 3 exchanges = 6 messages

export default function AskFieldCore() {
  const [isOpen, setIsOpen]         = useState(false);
  const [messages, setMessages]     = useState([]); // {role, content, sources, chips}[] — session memory only
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false); // thinking dots + input disabled
  const [revealText, setRevealText] = useState(null);  // string | null — partial word reveal overlay

  const inputRef       = useRef(null);
  const bottomRef      = useRef(null);
  const panelRef       = useRef(null);
  const genRef         = useRef(0);          // incremented per sendQuestion call; stale-check guard
  const revealTimerRef = useRef(null);       // setInterval handle for word reveal

  // Bundle all panel-close cleanup so setState is never called synchronously
  // inside an effect (react-hooks/set-state-in-effect).
  const handleClose = useCallback(() => {
    if (revealTimerRef.current) { clearInterval(revealTimerRef.current); revealTimerRef.current = null; }
    setIsThinking(false);
    setRevealText(null);
    setIsOpen(false);
  }, []);

  // Escape closes the panel
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && isOpen) handleClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, handleClose]);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  // Scroll conversation to bottom on new messages or thinking state changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isThinking]);

  // Cancel reveal interval on unmount
  useEffect(() => {
    return () => {
      if (revealTimerRef.current) clearInterval(revealTimerRef.current);
    };
  }, []);

  const sendQuestion = useCallback(async (question) => {
    const q = question.trim();
    if (!q || isThinking) return;

    // Clear any ongoing word reveal before starting a new question
    if (revealTimerRef.current) { clearInterval(revealTimerRef.current); revealTimerRef.current = null; }
    setRevealText(null);

    const gen = ++genRef.current;

    // Build history from current messages before adding the new user turn.
    // Sent to the server as untrusted context; capped at MAX_HISTORY_MESSAGES.
    const history = messages
      .slice(-MAX_HISTORY_MESSAGES)
      .map(({ role, content }) => ({ role, content }));

    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', content: q }]);
    setIsThinking(true);

    const startTime = Date.now();

    let responseData;
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q, history }),
      });
      const d = await res.json();
      if (res.ok) {
        responseData = {
          answer: d.answer,
          sources: d.sources ?? [],
          chips: d.chips ?? [],
          replyType: d.replyType ?? 'substantive',
          cta: d.cta ?? null,
        };
      } else {
        responseData = {
          answer: d.answer ?? d.error ?? 'Unable to answer this question right now.',
          sources: d.sources ?? [],
          chips: [],
          replyType: 'substantive',
          cta: null,
        };
      }
    } catch {
      responseData = {
        answer: 'Ask About FieldCore is temporarily unavailable. Please try again or contact us directly.',
        sources: [{ label: 'Contact FieldCore', href: '/contact' }],
        chips: [],
        replyType: 'substantive',
      };
    }

    if (gen !== genRef.current) return;

    // Enforce minimum thinking indicator duration
    const thinkMin = responseData.replyType === 'substantive' ? THINKING_MIN_MS : THINKING_MIN_SHORT_MS;
    const remaining = thinkMin - (Date.now() - startTime);
    if (remaining > 0) {
      await new Promise(resolve => setTimeout(resolve, remaining));
    }

    if (gen !== genRef.current) return;

    setIsThinking(false);

    const { answer, sources, chips, cta } = responseData;
    setMessages(prev => [...prev, { role: 'assistant', content: answer, sources, chips, cta }]);

    // Word-by-word reveal (skipped when prefers-reduced-motion or very short answers)
    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const words = answer.split(/\s+/).filter(Boolean);

    if (reducedMotion || words.length <= 3) return;

    const totalRevealMs = Math.min(words.length * REVEAL_MS_PER_WORD, REVEAL_MAX_MS);
    const intervalMs = Math.max(Math.floor(totalRevealMs / words.length), 16);

    let revealed = 1;
    setRevealText(words[0]);

    revealTimerRef.current = setInterval(() => {
      if (gen !== genRef.current) {
        clearInterval(revealTimerRef.current);
        revealTimerRef.current = null;
        setRevealText(null);
        return;
      }
      revealed += 1;
      if (revealed >= words.length) {
        clearInterval(revealTimerRef.current);
        revealTimerRef.current = null;
        setRevealText(null);
      } else {
        setRevealText(words.slice(0, revealed).join(' '));
      }
    }, intervalMs);
  }, [isThinking, messages]);

  function handleSubmit(e) {
    e.preventDefault();
    sendQuestion(inputValue);
  }

  const toggleOpen = () => isOpen ? handleClose() : setIsOpen(true);
  const isEmpty = messages.length === 0 && !isThinking;

  // Chips are shown only after the last assistant message, never while thinking or revealing
  const lastAssistantIdx = messages.reduce(
    (acc, msg, i) => (msg.role === 'assistant' ? i : acc),
    -1,
  );

  return (
    <>
      {/* ── Panel ────────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Ask About FieldCore"
          aria-modal="false"
          className="ask-panel"
          ref={panelRef}
        >
          {/* Header */}
          <div className="ask-header">
            <div className="ask-header-identity">
              <FieldCoreGlyph name="conversation" size={15} aria-hidden="true" className="ask-header-glyph" />
              <span className="ask-header-title">Ask About FieldCore</span>
            </div>
            <button
              className="ask-close"
              onClick={handleClose}
              aria-label="Close Ask About FieldCore"
              type="button"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="ask-content">
          <p className="ask-subtext">Answers from FieldCore&apos;s approved public information.</p>

          {/* Conversation */}
          <div
            className="ask-body"
            role="log"
            aria-live="polite"
            aria-label="Conversation"
            aria-atomic="false"
            aria-busy={isThinking || revealText !== null}
          >
            {/* Suggested questions — shown only before first message */}
            {isEmpty && (
              <div className="ask-suggested" aria-label="Suggested questions">
                {SUGGESTED_QUESTIONS.map(q => (
                  <button
                    key={q}
                    className="ask-suggested-btn"
                    onClick={() => sendQuestion(q)}
                    type="button"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, i) => {
              const isRevealingThis =
                revealText !== null && i === lastAssistantIdx && msg.role === 'assistant';
              // Remove source links whose href duplicates the CTA's href.
              const displaySources = msg.cta
                ? (msg.sources ?? []).filter(s => s.href !== msg.cta.href)
                : (msg.sources ?? []);
              return (
                <div key={i} className={`ask-msg ask-msg-${msg.role}`}>
                  {isRevealingThis ? (
                    <>
                      {/* Full text: SR-accessible via role="log", visually clipped */}
                      <p
                        className="ask-msg-text"
                        style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }}
                      >
                        {msg.content}
                      </p>
                      {/* Partial reveal: visual only, not announced by screen reader */}
                      <p aria-hidden="true" className="ask-msg-text">
                        {revealText}
                      </p>
                    </>
                  ) : (
                    <p className="ask-msg-text">{msg.content}</p>
                  )}
                  {displaySources.length > 0 && !isRevealingThis && (
                    <div className="ask-sources" aria-label="Related pages">
                      {displaySources.map((s, si) => (
                        <a key={si} href={s.href} className="ask-source-link">
                          {s.label}&nbsp;→
                        </a>
                      ))}
                    </div>
                  )}
                  {msg.cta && !isRevealingThis && (
                    <Link href={msg.cta.href} className="btn btn-sand ask-cta-btn">
                      {msg.cta.label}&nbsp;→
                    </Link>
                  )}
                  {/* Follow-up chips — only after the last assistant turn, not while thinking or revealing */}
                  {msg.role === 'assistant'
                    && i === lastAssistantIdx
                    && !isThinking
                    && !isRevealingThis
                    && msg.chips?.length > 0 && (
                    <div className="ask-chips" aria-label="Follow-up questions">
                      {msg.chips.map((chip, ci) => (
                        <button
                          key={ci}
                          className="ask-chip"
                          onClick={() => sendQuestion(chip)}
                          type="button"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {isThinking && (
              <div className="ask-msg ask-msg-assistant" aria-label="Thinking" role="status">
                <span className="ask-dot" aria-hidden="true" />
                <span className="ask-dot" aria-hidden="true" />
                <span className="ask-dot" aria-hidden="true" />
              </div>
            )}

            <div ref={bottomRef} aria-hidden="true" />
          </div>

          {/* Input */}
          <form className="ask-form" onSubmit={handleSubmit} noValidate>
            {/* Visually hidden label — input is labeled for screen readers */}
            <label htmlFor="ask-fieldcore-input" className="ask-label-sr">
              Ask a question about FieldCore
            </label>
            <div className="ask-input-row">
              <input
                id="ask-fieldcore-input"
                ref={inputRef}
                type="text"
                className="ask-input"
                placeholder="Ask a question…"
                value={inputValue}
                onChange={e => setInputValue(e.target.value.slice(0, MAX_INPUT))}
                autoComplete="off"
                disabled={isThinking}
                aria-describedby="ask-privacy-note"
              />
              <button
                type="submit"
                className="ask-send"
                aria-label="Send question"
                disabled={isThinking || !inputValue.trim()}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 2L11 13M22 2L15 22 11 13 2 9l20-7z" />
                </svg>
              </button>
            </div>
            <p id="ask-privacy-note" className="ask-privacy">
              Don&apos;t include confidential, customer, or personal information.
            </p>
          </form>
          </div>{/* end .ask-content */}
        </div>
      )}

      {/* ── Launcher ─────────────────────────────────────────────────── */}
      <button
        className={`ask-launcher${isOpen ? ' ask-launcher-open' : ''}`}
        onClick={toggleOpen}
        aria-label={isOpen ? 'Ask About FieldCore — close assistant' : 'Open Ask About FieldCore'}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        type="button"
      >
        <FieldCoreGlyph name="conversation" size={18} aria-hidden="true" />
        <span className="ask-launcher-label" aria-hidden="true">Ask About FieldCore</span>
      </button>
    </>
  );
}
