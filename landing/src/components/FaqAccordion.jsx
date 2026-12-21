'use client';
import { useState } from 'react';
import { FAQ_ITEMS } from '@/data/faqData';

/**
 * Shared accessible FAQ accordion.
 *
 * Props:
 *   headingLevel  — 2 on the standalone /faq page (h1 is the page title);
 *                   3 in Section 17 (h2 is the section heading).
 *   idPrefix      — prefix for button and panel ids, keeps multiple instances
 *                   on a page from sharing ids.
 *   openId        — controlled open state (from parent). When provided,
 *                   onToggle must also be provided.
 *   onToggle      — controlled toggle handler. When provided, the component
 *                   is fully controlled and uses no internal state.
 *   visibleCount  — if provided, only the first N items get fq-item--visible.
 *                   Used by Section 17 for stagger animation. Omit for the
 *                   standalone /faq page (all items visible immediately).
 */
export default function FaqAccordion({
  headingLevel = 3,
  idPrefix = 'fq',
  openId: controlledOpenId,
  onToggle: controlledOnToggle,
  visibleCount,
}) {
  const [localOpenId, setLocalOpenId] = useState('faq-01');

  const isControlled = controlledOnToggle !== undefined;
  const openId = isControlled ? controlledOpenId : localOpenId;

  function handleToggle(id) {
    if (isControlled) {
      controlledOnToggle(id);
    } else {
      setLocalOpenId(prev => (prev === id ? null : id));
    }
  }

  function handleKeyDown(e, id) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle(id);
    }
  }

  const Heading = `h${headingLevel}`;

  return (
    <div className="fq-list">
      {FAQ_ITEMS.map((item, i) => {
        const isOpen = openId === item.id;
        const isVisible = visibleCount === undefined ? true : i < visibleCount;

        return (
          <div
            key={item.id}
            className={`fq-item${isVisible ? ' fq-item--visible' : ''}${isOpen ? ' fq-item--open' : ''}`}
          >
            <Heading className="fq-question">
              <button
                id={`${idPrefix}-btn-${item.id}`}
                className="fq-btn"
                aria-expanded={isOpen}
                aria-controls={`${idPrefix}-panel-${item.id}`}
                onClick={() => handleToggle(item.id)}
                onKeyDown={e => handleKeyDown(e, item.id)}
              >
                <span className="fq-num" aria-hidden="true">{item.num}</span>
                <span className="fq-q-text">{item.q}</span>
                <span className="fq-indicator" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </Heading>

            <div
              id={`${idPrefix}-panel-${item.id}`}
              role="region"
              aria-labelledby={`${idPrefix}-btn-${item.id}`}
              className={`fq-panel${isOpen ? ' fq-panel--open' : ''}`}
            >
              <div className="fq-panel-inner">
                <p className="fq-a-text">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
