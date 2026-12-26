export type IllustrationId =
  | 'fingerprint'
  | 'dna'
  | 'rifling'
  | 'bloodstain'
  | 'glass'
  | 'arson'
  | 'ld50'
  | 'chromatography'
  | 'skull'
  | 'hair'
  | 'document'
  | 'shoeprint'
  | 'chain'
  | 'explosion'
  | 'microscope'
  | 'odontology'
  | 'gsr'
  | 'cyber'
  | 'entomology'
  | 'timeline'
  | 'spectrometry'
  | 'toolmark';

export function DictionaryIllustration({ id, label }: { id: IllustrationId; label: string }) {
  return (
    <figure className="dict-figure" aria-label={`Diagram: ${label}`}>
      <div className="dict-svg-wrap">
        {id === 'fingerprint' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            {/* Arch */}
            <g transform="translate(38 56)">
              <path d="M-22 22 C -12 -6, 12 -6, 22 22" stroke="currentColor" strokeWidth="1.8" opacity="0.6" />
              <path d="M-24 12 C -10 -18, 10 -18, 24 12" stroke="currentColor" strokeWidth="1.8" opacity="0.85" />
              <path d="M-20 0 C -8 -28, 8 -28, 20 0" stroke="var(--accent)" strokeWidth="2" />
              <text x="0" y="42" textAnchor="middle" className="dict-svg-lbl">Arch</text>
            </g>
            {/* Loop */}
            <g transform="translate(110 56)">
              <path d="M-22 24 C -24 -22, 16 -32, 18 -2 C 18 14, 14 22, 14 26" stroke="currentColor" strokeWidth="1.7" opacity="0.65" />
              <path d="M-12 24 C -14 -12, 8 -18, 8 0 C 8 10, 4 18, 2 24" stroke="var(--accent)" strokeWidth="2" />
              <path d="M-3 22 C -3 2, 2 -2, 2 10" stroke="currentColor" strokeWidth="1.7" />
              <circle cx="-18" cy="14" r="2.2" fill="var(--accent)" />
              <text x="0" y="42" textAnchor="middle" className="dict-svg-lbl">Loop</text>
            </g>
            {/* Whorl */}
            <g transform="translate(182 56)">
              <ellipse cx="0" cy="-2" rx="22" ry="26" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
              <ellipse cx="0" cy="-2" rx="15" ry="18" stroke="currentColor" strokeWidth="1.8" opacity="0.8" />
              <ellipse cx="0" cy="-2" rx="8" ry="10" stroke="var(--accent)" strokeWidth="2" />
              <circle cx="0" cy="-2" r="2" fill="var(--accent)" />
              <text x="0" y="42" textAnchor="middle" className="dict-svg-lbl">Whorl</text>
            </g>
          </svg>
        )}

        {id === 'dna' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <path d="M22 36 C 54 10, 86 64, 118 36 S 176 10, 200 36" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M22 66 C 54 92, 86 38, 118 66 S 176 92, 200 66" stroke="currentColor" strokeWidth="2.2" opacity="0.72" strokeLinecap="round" />
            {[36, 56, 76, 98, 120, 142, 164, 184].map((x, i) => (
              <line key={x} x1={x} y1={i % 2 === 0 ? 31 : 40} x2={x} y2={i % 2 === 0 ? 71 : 62} stroke="currentColor" strokeWidth="1.6" opacity="0.6" />
            ))}
            <text x="64" y="102" textAnchor="middle" className="dict-svg-lbl">A–T · G–C base pairs</text>
            <text x="166" y="102" textAnchor="middle" className="dict-svg-lbl">STR repeat</text>
          </svg>
        )}

        {id === 'rifling' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <g transform="translate(64 52)">
              <circle cx="0" cy="0" r="34" stroke="currentColor" strokeWidth="2" opacity="0.45" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <path
                  key={deg}
                  d="M-8 -30 L8 -30 L6 -22 L-6 -22 Z"
                  fill="var(--accent)"
                  opacity="0.72"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="21" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x="0" y="50" textAnchor="middle" className="dict-svg-lbl">Lands &amp; Grooves</text>
            </g>
            <g transform="translate(160 52)">
              <path d="M-32 -12 L10 -12 C 26 -12, 34 -4, 34 0 C 34 4, 26 12, 10 12 L-32 12 Z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
              <path d="M-24 -12 L-12 12 M-6 -12 L6 12 M12 -12 L22 9" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="0" y="50" textAnchor="middle" className="dict-svg-lbl">Twist Striations</text>
            </g>
          </svg>
        )}

        {id === 'bloodstain' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <g transform="translate(52 50)">
              <circle cx="0" cy="0" r="18" fill="var(--accent)" fillOpacity="0.75" />
              <circle cx="0" cy="0" r="18" stroke="var(--accent)" strokeWidth="1.5" />
              <text x="0" y="42" textAnchor="middle" className="dict-svg-lbl">90° Circular</text>
            </g>
            <g transform="translate(122 48)">
              <ellipse cx="0" cy="0" rx="22" ry="11" fill="var(--accent)" fillOpacity="0.75" />
              <line x1="-22" y1="0" x2="22" y2="0" stroke="var(--bg)" strokeWidth="1.1" />
              <line x1="0" y1="-11" x2="0" y2="11" stroke="var(--bg)" strokeWidth="1.1" />
              <text x="0" y="44" textAnchor="middle" className="dict-svg-lbl">30° sin(W/L)</text>
            </g>
            <g transform="translate(184 48)">
              <path d="M-22 0 Q -2 -8, 12 -4 L 24 0 L 12 4 Q -2 8, -22 0 Z" fill="var(--accent)" fillOpacity="0.82" />
              <circle cx="29" cy="0" r="2" fill="var(--accent)" />
              <text x="0" y="44" textAnchor="middle" className="dict-svg-lbl">Tail Direction →</text>
            </g>
          </svg>
        )}

        {id === 'glass' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <rect x="24" y="14" width="172" height="80" rx="6" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
            <circle cx="110" cy="54" r="6" fill="var(--accent)" fillOpacity="0.4" stroke="var(--accent)" strokeWidth="1.8" />
            {/* Radial cracks */}
            <path d="M110 48 L106 16 M115 51 L176 22 M116 57 L186 78 M108 60 L96 92 M104 54 L36 62" stroke="var(--accent)" strokeWidth="1.8" />
            {/* Concentric cracks */}
            <circle cx="110" cy="54" r="20" stroke="currentColor" strokeWidth="1.3" strokeDasharray="5 4" />
            <circle cx="110" cy="54" r="34" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 6" opacity="0.6" />
            <text x="110" y="108" textAnchor="middle" className="dict-svg-lbl">Radial (first) · Concentric (ring)</text>
          </svg>
        )}

        {id === 'arson' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <rect x="26" y="14" width="168" height="78" rx="4" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
            {/* V-pattern plume */}
            <path d="M110 92 L58 18 H162 Z" fill="var(--accent)" fillOpacity="0.16" stroke="var(--accent)" strokeWidth="2.1" />
            <path d="M110 88 C 96 66, 98 46, 110 30 C 122 46, 124 66, 110 88 Z" fill="var(--accent)" fillOpacity="0.38" />
            <circle cx="110" cy="86" r="4" fill="var(--accent)" />
            <text x="110" y="108" textAnchor="middle" className="dict-svg-lbl">V-Pattern pointing to Point of Origin</text>
          </svg>
        )}

        {id === 'ld50' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <path d="M34 16 V86 H196" stroke="currentColor" strokeWidth="1.8" />
            <path d="M38 84 C 74 84, 88 22, 138 20 H190" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="34" y1="52" x2="100" y2="52" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 4" />
            <line x1="100" y1="52" x2="100" y2="86" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 4" />
            <circle cx="100" cy="52" r="4" fill="var(--accent)" />
            <text x="24" y="55" textAnchor="end" className="dict-svg-lbl">50%</text>
            <text x="100" y="102" textAnchor="middle" className="dict-svg-lbl">LD₅₀ Dose</text>
            <text x="166" y="102" textAnchor="middle" className="dict-svg-lbl">Response</text>
          </svg>
        )}

        {id === 'chromatography' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <path d="M24 88 H196" stroke="currentColor" strokeWidth="1.8" />
            <path d="M28 88 L46 88 L56 42 L66 88 L90 88 L104 20 L118 88 L142 88 L156 54 L170 88 L192 88" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="104" y1="20" x2="104" y2="88" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
            <text x="56" y="104" textAnchor="middle" className="dict-svg-lbl">t₁</text>
            <text x="104" y="104" textAnchor="middle" className="dict-svg-lbl">Peak (Rt)</text>
            <text x="156" y="104" textAnchor="middle" className="dict-svg-lbl">t₃</text>
          </svg>
        )}

        {id === 'skull' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <g transform="translate(110 52)">
              <path d="M-28 -2 C -28 -30, 28 -30, 28 -2 C 28 16, 18 24, 15 36 H-15 C -18 24, -28 16, -28 -2 Z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.06" />
              {/* Sutures */}
              <path d="M-16 -22 L-8 -16 L0 -23 L8 -16 L16 -22" stroke="var(--accent)" strokeWidth="1.8" />
              <circle cx="-10" cy="4" r="6" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="10" cy="4" r="6" stroke="currentColor" strokeWidth="1.6" />
              <polygon points="0,12 4,21 -4,21" stroke="currentColor" strokeWidth="1.4" />
              <path d="M-10 30 H10" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2" />
            </g>
            <text x="110" y="104" textAnchor="middle" className="dict-svg-lbl">Cranial Sutures &amp; Landmarks</text>
          </svg>
        )}

        {id === 'hair' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <rect x="26" y="34" width="168" height="36" rx="18" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.06" />
            {/* Cuticle scales */}
            <path d="M40 34 Q 52 52, 40 70 M60 34 Q 72 52, 60 70 M80 34 Q 92 52, 80 70" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
            {/* Medulla center */}
            <line x1="42" y1="52" x2="178" y2="52" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" strokeDasharray="16 8" opacity="0.82" />
            <text x="58" y="96" textAnchor="middle" className="dict-svg-lbl">Cuticle</text>
            <text x="112" y="96" textAnchor="middle" className="dict-svg-lbl">Cortex</text>
            <text x="166" y="96" textAnchor="middle" className="dict-svg-lbl">Medulla</text>
          </svg>
        )}

        {id === 'document' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <rect x="34" y="16" width="152" height="74" rx="8" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.04" />
            <line x1="48" y1="62" x2="172" y2="62" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
            <path d="M52 58 C 62 32, 72 68, 82 48 S 102 36, 114 56 S 134 38, 152 54 Q 160 60, 168 48" stroke="var(--accent)" strokeWidth="2.3" strokeLinecap="round" />
            <circle cx="114" cy="56" r="10" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="110" y="106" textAnchor="middle" className="dict-svg-lbl">Baseline · Slant · Pen Lift</text>
          </svg>
        )}

        {id === 'shoeprint' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <g transform="translate(86 52) rotate(-14)">
              <path d="M-14 -34 C -2 -44, 16 -40, 18 -18 C 20 0, 12 10, 12 22 C 12 36, -12 36, -12 20 C -12 8, -22 -14, -14 -34 Z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
              <path d="M-11 -18 H11 M-12 -8 H12 M-10 2 H10 M-8 20 H8" stroke="var(--accent)" strokeWidth="2.2" />
            </g>
            <g transform="translate(148 52)">
              <path d="M-12 -14 L10 -6 L-2 12" stroke="var(--accent)" strokeWidth="2" />
              <text x="0" y="42" textAnchor="middle" className="dict-svg-lbl">Wear &amp; Cut</text>
            </g>
            <text x="78" y="104" textAnchor="middle" className="dict-svg-lbl">Tread Pattern</text>
          </svg>
        )}

        {id === 'chain' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            {[20, 82, 144].map((x, idx) => (
              <g key={x}>
                <rect x={x} y="32" width="54" height="36" rx="10" stroke={idx === 1 ? 'var(--accent)' : 'currentColor'} strokeWidth="1.9" fill={idx === 1 ? 'var(--accent)' : 'currentColor'} fillOpacity="0.08" />
                <text x={x + 27} y="54" textAnchor="middle" className="dict-svg-lbl">
                  {idx === 0 ? 'Scene' : idx === 1 ? 'Lab Seal' : 'Court'}
                </text>
              </g>
            ))}
            <path d="M74 50 H82 M136 50 H144" stroke="var(--accent)" strokeWidth="2" />
            <text x="110" y="96" textAnchor="middle" className="dict-svg-lbl">Unbroken Sealed Transfer Log</text>
          </svg>
        )}

        {id === 'explosion' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <g transform="translate(110 52)">
              <circle cx="0" cy="0" r="38" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.5" />
              <circle cx="0" cy="0" r="24" stroke="var(--accent)" strokeWidth="1.8" opacity="0.7" />
              <polygon points="0,-32 6,-10 28,-18 12,0 26,18 6,12 0,32 -6,12 -26,18 -12,0 -28,-18 -6,-10" fill="var(--accent)" fillOpacity="0.28" stroke="var(--accent)" strokeWidth="1.7" />
              <circle cx="0" cy="0" r="4" fill="var(--accent)" />
            </g>
            <text x="110" y="106" textAnchor="middle" className="dict-svg-lbl">Shockwave · Seat · Fragmentation</text>
          </svg>
        )}

        {id === 'microscope' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <g transform="translate(110 54)">
              <line x1="-22" y1="34" x2="22" y2="34" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M12 34 C 24 14, 24 -8, 10 -22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <rect x="-18" y="-34" width="12" height="36" rx="3" transform="rotate(20 -12 -16)" stroke="var(--accent)" strokeWidth="2" fill="var(--accent)" fillOpacity="0.14" />
              <line x1="-22" y1="16" x2="10" y2="16" stroke="currentColor" strokeWidth="2.2" />
            </g>
            <text x="110" y="106" textAnchor="middle" className="dict-svg-lbl">Comparison / Optical Stage</text>
          </svg>
        )}

        {id === 'odontology' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <path d="M40 70 C 48 22, 172 22, 180 70" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.55" />
            {[54, 72, 90, 110, 130, 148, 166].map((x, idx) => {
              const y = idx === 0 || idx === 6 ? 62 : idx === 1 || idx === 5 ? 46 : idx === 2 || idx === 4 ? 36 : 32;
              return (
                <rect
                  key={x}
                  x={x - 7}
                  y={y}
                  width="14"
                  height="16"
                  rx="4"
                  stroke={idx === 2 || idx === 4 ? 'var(--accent)' : 'currentColor'}
                  strokeWidth="1.8"
                  fill={idx === 2 || idx === 4 ? 'var(--accent)' : 'currentColor'}
                  fillOpacity="0.14"
                />
              );
            })}
            <text x="110" y="102" textAnchor="middle" className="dict-svg-lbl">Dental Arcade &amp; Restoration Chart</text>
          </svg>
        )}

        {id === 'gsr' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <rect x="20" y="42" width="38" height="22" rx="3" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.12" />
            <path d="M58 53 L188 18 V88 Z" fill="var(--accent)" fillOpacity="0.1" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 4" />
            {[
              [78, 50], [92, 58], [108, 44], [122, 62], [138, 40], [148, 56], [164, 34], [168, 68], [116, 52],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.6" fill="var(--accent)" />
            ))}
            <text x="118" y="106" textAnchor="middle" className="dict-svg-lbl">Pb · Ba · Sb Primer Plume</text>
          </svg>
        )}

        {id === 'cyber' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <rect x="34" y="20" width="152" height="66" rx="10" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.05" />
            <text x="110" y="46" textAnchor="middle" className="dict-svg-code">SHA-256</text>
            <text x="110" y="66" textAnchor="middle" className="dict-svg-lbl">a9f3 · 7c02 · e81b · 4d90</text>
            <text x="110" y="104" textAnchor="middle" className="dict-svg-lbl">Write-Blocker + Forensic Hash</text>
          </svg>
        )}

        {id === 'entomology' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <line x1="28" y1="54" x2="192" y2="54" stroke="currentColor" strokeWidth="1.8" />
            {[42, 88, 134, 180].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy="54" r={idx === 2 ? 10 : 8} stroke="var(--accent)" strokeWidth="1.9" fill="var(--accent)" fillOpacity="0.14" />
                <text x={x} y="82" textAnchor="middle" className="dict-svg-lbl">
                  {idx === 0 ? 'Egg' : idx === 1 ? 'Larva' : idx === 2 ? 'Pupa' : 'Adult'}
                </text>
              </g>
            ))}
            <text x="110" y="104" textAnchor="middle" className="dict-svg-lbl">Post-Mortem Interval (PMI) Cycle</text>
          </svg>
        )}

        {id === 'timeline' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <line x1="26" y1="54" x2="194" y2="54" stroke="currentColor" strokeWidth="2" />
            <circle cx="48" cy="54" r="6" fill="var(--accent)" />
            <circle cx="110" cy="54" r="6" fill="currentColor" />
            <circle cx="172" cy="54" r="6" fill="var(--accent)" />
            <text x="48" y="34" textAnchor="middle" className="dict-svg-lbl">Pallor</text>
            <text x="110" y="34" textAnchor="middle" className="dict-svg-lbl">Algor / Livor</text>
            <text x="172" y="34" textAnchor="middle" className="dict-svg-lbl">Rigor</text>
            <text x="110" y="96" textAnchor="middle" className="dict-svg-lbl">Estimated Time Since Death</text>
          </svg>
        )}

        {id === 'spectrometry' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <path d="M26 16 V86 H196" stroke="currentColor" strokeWidth="1.7" />
            {[46, 68, 86, 112, 126, 148, 174].map((x, idx) => {
              const h = [22, 46, 18, 62, 28, 40, 20][idx];
              return <line key={x} x1={x} y1="86" x2={x} y2={86 - h} stroke={idx === 3 ? 'var(--accent)' : 'currentColor'} strokeWidth="4" strokeLinecap="round" />;
            })}
            <text x="112" y="104" textAnchor="middle" className="dict-svg-lbl">m/z Ratio &amp; Spectral Fingerprint</text>
          </svg>
        )}

        {id === 'toolmark' && (
          <svg viewBox="0 0 220 116" className="dict-svg" fill="none">
            <rect x="26" y="20" width="76" height="66" rx="6" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.06" />
            <rect x="118" y="20" width="76" height="66" rx="6" stroke="var(--accent)" strokeWidth="1.6" fill="var(--accent)" fillOpacity="0.06" />
            {[32, 42, 48, 62, 74, 86].map((y) => (
              <g key={y}>
                <line x1="34" y1={y} x2="96" y2={y} stroke="currentColor" strokeWidth={y % 4 === 0 ? 2 : 1.1} />
                <line x1="126" y1={y} x2="186" y2={y} stroke="var(--accent)" strokeWidth={y % 4 === 0 ? 2 : 1.1} />
              </g>
            ))}
            <line x1="110" y1="16" x2="110" y2="90" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="110" y="106" textAnchor="middle" className="dict-svg-lbl">Side-by-Side Striation Alignment</text>
          </svg>
        )}
      </div>
      <figcaption className="dict-fig-caption">{label}</figcaption>
    </figure>
  );
}
