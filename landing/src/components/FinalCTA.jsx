'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export default function FinalCTA() {
  const sectionRef = useRef(null);
  const timersRef  = useRef([]);
  const firedRef   = useRef(false);

  const [showField,     setShowField]     = useState(false);
  const [showEyebrow,   setShowEyebrow]   = useState(false);
  const [showLine1,     setShowLine1]     = useState(false);
  const [showLine2,     setShowLine2]     = useState(false);
  const [showSupport,   setShowSupport]   = useState(false);
  const [showPrimary,   setShowPrimary]   = useState(false);
  const [showSecondary, setShowSecondary] = useState(false);
  const [showClosing,   setShowClosing]   = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !firedRef.current) {
          firedRef.current = true;

          function add(fn, d) {
            const id = setTimeout(fn, d);
            timersRef.current.push(id);
          }

          add(() => setShowField(true),       0);
          add(() => setShowEyebrow(true),   200);
          add(() => setShowLine1(true),     450);
          add(() => setShowLine2(true),     750);
          add(() => setShowSupport(true),  1050);
          add(() => setShowPrimary(true),  1350);
          add(() => setShowSecondary(true),1600);
          add(() => setShowClosing(true),  1900);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <section
      id="final-cta"
      className="fin-section"
      ref={sectionRef}
      aria-labelledby="fin-heading"
    >
      <div className="fin-inner">

        {/* ── Closing field (authorization-boundary motif) ── */}
        <div className={`fin-field${showField ? ' fin-field--on' : ''}`}>

          <p className={`fin-eyebrow${showEyebrow ? ' fin-eyebrow--on' : ''}`}>
            Authorization infrastructure
          </p>

          <h2 id="fin-heading" className="fin-h2">
            <span className={`fin-h2-line${showLine1 ? ' fin-h2-line--on' : ''}`}>
              Make authorization explicit.
            </span>
            <span className={`fin-h2-line${showLine2 ? ' fin-h2-line--on' : ''}`}>
              Before the action happens.
            </span>
          </h2>

          <p className={`fin-support${showSupport ? ' fin-support--on' : ''}`}>
            FieldCore gives institutions a controlled way to evaluate whether a specific
            actor is authorized to perform a consequential action under the authority,
            policy, and context that govern it.
          </p>

          <div
            className={`fin-ctas${showPrimary ? ' fin-ctas--on' : ''}`}
            role="group"
            aria-label="Next steps"
          >
            <Link href="/contact" className="btn btn-sand btn-lg">
              Discuss your authorization use case
            </Link>
            <Link
              href="#how-it-works"
              className={`fin-cta-text${showSecondary ? ' fin-cta-text--on' : ''}`}
            >
              See how FieldCore works
            </Link>
          </div>

        </div>

        {/* ── Closing line ── */}
        <div className={`fin-closing${showClosing ? ' fin-closing--on' : ''}`}>
          <div className="fin-closing-rule" aria-hidden="true" />
          <p className="fin-closing-text">
            Identity establishes who someone is.<br />
            FieldCore evaluates whether they are authorized to act.
          </p>
        </div>

      </div>
    </section>
  );
}
