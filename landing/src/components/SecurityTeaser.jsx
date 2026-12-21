'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const BOUNDARIES = [
  {
    id: 'institution',
    num: '01',
    label: 'Institution boundary',
    body: "Each institution's data and authorization decisions are isolated from other institutions' environments.",
  },
  {
    id: 'verification',
    num: '02',
    label: 'Human verification boundary',
    body: 'AI stops at candidate extraction. Only an authenticated human with the verification capability can establish verified authority.',
  },
  {
    id: 'execution',
    num: '03',
    label: 'Execution boundary',
    body: "FieldCore returns an authorization decision. The institution's existing systems remain responsible for executing the underlying action.",
  },
];

export default function SecurityTeaser() {
  const sectionRef = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setEntered(true); io.disconnect(); }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="security"
      className={`sct-section${entered ? ' sct-entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="sct-heading"
    >
      <div className="sct-inner">

        {/* Header */}
        <div className="sct-header sct-reveal">
          <p className="sct-eyebrow">Security &amp; Trust</p>
          <h2 id="sct-heading" className="sct-headline">
            Authorization is a security boundary.<br />
            Make it explicit.
          </h2>
          <p className="sct-support">
            FieldCore separates institutional data, human verification, authorization
            capabilities, and execution into clearly defined boundaries so consequential
            actions are evaluated under the right controls.
          </p>
        </div>

        {/* Three key boundaries */}
        <div className="sct-boundaries sct-reveal-mid" aria-label="Authorization security boundaries">
          {BOUNDARIES.map((b) => (
            <div key={b.id} className="sct-boundary">
              <div className="sct-boundary-head">
                <span className="sct-boundary-num" aria-hidden="true">{b.num}</span>
                <p className="sct-boundary-label">{b.label}</p>
              </div>
              <p className="sct-boundary-body">{b.body}</p>
            </div>
          ))}
        </div>

        {/* Deep link to Security & Trust page */}
        <div className="sct-cta-row sct-reveal-late">
          <Link href="/security-trust" className="sct-link">
            See full security architecture →
          </Link>
        </div>

      </div>
    </section>
  );
}
