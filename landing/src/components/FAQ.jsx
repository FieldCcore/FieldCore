'use client';
import { useState } from 'react';
import { FAQ_ITEMS } from '@/data/faqData';
import Link from 'next/link';

const PREVIEW_ITEMS = FAQ_ITEMS.slice(0, 4);

export default function FAQ() {
  const [openId, setOpenId] = useState('faq-01');

  function handleToggle(id) {
    setOpenId(prev => (prev === id ? null : id));
  }

  function handleKeyDown(e, id) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle(id);
    }
  }

  return (
    <section
      id="faq"
      className="fq-section"
      aria-labelledby="fq-heading"
    >
      <div className="fq-inner">

        <div className="fq-header">
          <p className="fq-eyebrow">Frequently asked questions</p>
          <h2 id="fq-heading" className="fq-h2">
            The questions behind the authorization layer.
          </h2>
        </div>

        <div className="fq-list">
          {PREVIEW_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`fq-item fq-item--visible${isOpen ? ' fq-item--open' : ''}`}
              >
                <h3 className="fq-question">
                  <button
                    id={`fq-btn-${item.id}`}
                    className="fq-btn"
                    aria-expanded={isOpen}
                    aria-controls={`fq-panel-${item.id}`}
                    onClick={() => handleToggle(item.id)}
                    onKeyDown={(e) => handleKeyDown(e, item.id)}
                  >
                    <span className="fq-num" aria-hidden="true">{item.num}</span>
                    <span className="fq-q-text">{item.q}</span>
                    <span className="fq-indicator" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                </h3>
                <div
                  id={`fq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`fq-btn-${item.id}`}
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

        <div className="fq-preview-footer">
          <Link href="/faq" className="fq-view-all">
            View all frequently asked questions →
          </Link>
        </div>

      </div>
    </section>
  );
}
