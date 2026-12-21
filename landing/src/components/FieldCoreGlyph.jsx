export const GLYPH_REGISTRY = {
  signal: (<><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"/><path d="M12 17.5V14"/><path d="M9 14Q12 8.5 15 14"/><path d="M5.5 14Q12 3 18.5 14"/></>),
  interlock: (<><ellipse cx="8.5" cy="12" rx="3.5" ry="5"/><ellipse cx="15.5" cy="12" rx="3.5" ry="5"/></>),
  lifeline: (<polyline points="2,12 5.5,12 7.5,7 9.5,17 11.5,12 13.5,12 15,9.5 16.5,14.5 18.5,12 22,12"/>),
  'editorial-page': (<><path d="M6 3h9l3 3v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M15 3v3h3"/><path d="M9 10h6M9 13h6M9 16h4"/></>),
  'identity-ring': (<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.5" r="2.5"/><path d="M7 19a5.5 5.5 0 0 1 10 0"/></>),
  'authority-mark': (<><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 8h5M8 12h8"/><circle cx="14" cy="16.5" r="2.5"/><path d="M17 14l1.5-1.5"/></>),
  'evidence-stack': (<><rect x="3" y="7" width="13" height="15" rx="1.5"/><path d="M7 4h13a1.5 1.5 0 0 1 1.5 1.5V16"/><path d="M6.5 11h7M6.5 14h7M6.5 17h4"/></>),
  'verification-seal': (<><circle cx="9" cy="8" r="3"/><path d="M3 21a6 6 0 0 1 12 0"/><circle cx="18" cy="12" r="3"/><path d="M18 10v4M16 12h4"/></>),
  'policy-bracket': (<><path d="M8 5H5V19H8"/><path d="M16 5h3V19h-3"/><path d="M8 10h8M8 14h8"/></>),
  'decision-diamond': (<><path d="M12 2L22 12 12 22 2 12Z"/><path d="M12 7v5M12 15v2"/></>),
  'boundary-frame': (<><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9H1M4 15H1M20 9h3M20 15h3M9 4V1M15 4V1M9 20v3M15 20v3"/></>),
  'institution-grid': (<><rect x="2" y="2" width="8.5" height="8.5" rx="1"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1"/></>),
  'human-gate': (<><path d="M2 14H22"/><path d="M9 14V7M15 14V7"/><path d="M9 7h6"/><circle cx="12" cy="18.5" r="2.5"/><path d="M8.5 23a3.5 3.5 0 0 1 7 0"/></>),
  'capability-split': (<><path d="M12 3V10"/><path d="M12 10L5.5 20"/><path d="M12 10L18.5 20"/><circle cx="12" cy="3" r="1.5"/><circle cx="5.5" cy="20" r="1.5"/><circle cx="18.5" cy="20" r="1.5"/></>),
  'machine-link': (<><rect x="1" y="9" width="7" height="6" rx="1"/><rect x="16" y="9" width="7" height="6" rx="1"/><path d="M8 12h3M13 12h3"/><circle cx="12" cy="12" r="2"/></>),
  'execution-arrow': (<><path d="M12 2V22" strokeDasharray="3 2"/><path d="M2 12H9M15 12H20"/><path d="M17 9l4 3-4 3"/></>),
  'history-loop': (<><path d="M22 12A10 10 0 0 1 4.5 18.5"/><path d="M2 12A10 10 0 0 1 19.5 5.5"/><path d="M2 8l2.5 4H0"/><path d="M12 8v5l3 2"/></>),
  'assurance-ring': (<><path d="M12 3A9 9 0 0 1 21 12"/><path d="M4 8A9 9 0 0 0 12 21"/><circle cx="12" cy="3" r="1.5"/><circle cx="12" cy="21" r="1.5"/></>),
  'security-standard': (<><rect x="2" y="2" width="9" height="9" rx="1"/><rect x="13" y="2" width="9" height="9" rx="1"/><rect x="2" y="13" width="9" height="9" rx="1"/><path d="M13 17h5M13 20h5M15 13v9"/></>),
  probe: (<><path d="M4 20L14 10"/><circle cx="17" cy="7" r="4"/><path d="M14 10L17.5 3"/><circle cx="17" cy="7" r="1.5"/></>),
  'privacy-boundary': (<><circle cx="12" cy="8" r="3"/><path d="M8 11.5a4 4 0 0 0 8 0"/><rect x="3" y="13" width="18" height="9" rx="1.5"/><path d="M8 13v-1.5"/></>),
  'global-privacy': (<><circle cx="12" cy="12" r="9"/><path d="M3 12H21"/><path d="M12 3Q7.5 12 12 21Q16.5 12 12 3"/><path d="M7.5 7h9M7.5 17h9"/></>),
  'developer-nodes': (<><circle cx="5" cy="12" r="3"/><circle cx="19" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 12L16 7M8 12L16 17"/></>),
  'use-case-lens': (<><circle cx="11" cy="11" r="7"/><path d="M17 17L22 22"/><path d="M8 11h6M11 8v6"/></>),
  'banking-ledger': (<><rect x="2" y="3" width="20" height="18" rx="1.5"/><path d="M2 8h20M2 13h20"/><path d="M7 3v18M14 3v18"/></>),
  'clinical-cross': (<path d="M10 4Q10 2 12 2Q14 2 14 4V10H20Q22 10 22 12Q22 14 20 14H14V20Q14 22 12 22Q10 22 10 20V14H4Q2 14 2 12Q2 10 4 10H10V4Z"/>),
  'section-mark': (<><path d="M16.5 5C16.5 3.34 15.16 2 13.5 2H10.5C8.84 2 7.5 3.34 7.5 5C7.5 6.66 8.84 8 10.5 8H13.5C15.16 8 16.5 9.34 16.5 11C16.5 12.66 15.16 14 13.5 14H10.5C8.84 14 7.5 12.66 7.5 11"/><path d="M16.5 13C16.5 11.34 15.16 10 13.5 10H10.5C8.84 10 7.5 11.34 7.5 13C7.5 14.66 8.84 16 10.5 16H13.5C15.16 16 16.5 17.34 16.5 19C16.5 20.66 15.16 22 13.5 22H10.5C8.84 22 7.5 20.66 7.5 19"/></>),
  'operations-node': (<><circle cx="12" cy="12" r="3"/><path d="M12 2V9M12 15V22M2 12H9M15 12H22M4.9 4.9L8.7 8.7M15.3 15.3L19.1 19.1M4.9 19.1L8.7 15.3M15.3 8.7L19.1 4.9"/></>),
  'arrow-ne': (<><path d="M6 18L18 6"/><path d="M6 6h12v12"/></>),
  'chevron-right': (<path d="M9 5L17 12 9 19"/>),
  'conversation': (<><path d="M5 2H19A3 3 0 0 1 22 5V14A3 3 0 0 1 19 17H10L4 22 5 17A3 3 0 0 1 2 14V5A3 3 0 0 1 5 2Z"/><circle cx="8" cy="9.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="9.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="16" cy="9.5" r="1.5" fill="currentColor" stroke="none"/></>),
};

export const GLYPH_NAMES = Object.keys(GLYPH_REGISTRY);

export default function FieldCoreGlyph({
  name,
  size = 20,
  className,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden,
}) {
  const paths = GLYPH_REGISTRY[name];
  if (!paths) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={ariaLabel ? 'img' : undefined}
      aria-hidden={ariaLabel ? undefined : (ariaHidden ?? true)}
      aria-label={ariaLabel}
      className={className}
    >
      {paths}
    </svg>
  );
}
