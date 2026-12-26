interface CollectionBackdropProps {
  collectionId: string | null;
}

function AnthropologyScene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-anthro"
      fill="none"
    >
      {/* Archaeological excavation grid trench clearly framed along open right/lower area */}
      <g stroke="currentColor" strokeWidth="1.4" opacity="0.46">
        <path d="M900 450 L1385 450 L1415 780 L860 780 Z" strokeDasharray="8 7" />
        <line x1="1028" y1="450" x2="1008" y2="780" strokeDasharray="5 7" />
        <line x1="1152" y1="450" x2="1152" y2="780" strokeDasharray="5 7" />
        <line x1="1276" y1="450" x2="1296" y2="780" strokeDasharray="5 7" />
        <line x1="886" y1="560" x2="1398" y2="560" strokeDasharray="5 7" />
        <line x1="872" y1="670" x2="1408" y2="670" strokeDasharray="5 7" />
      </g>

      {/* Bold stratigraphic soil layers across the lower half */}
      <g stroke="currentColor" strokeLinecap="round">
        <path d="M-20 690 C 260 652, 560 735, 880 688 S 1260 650, 1460 692" strokeWidth="2" opacity="0.42" />
        <path d="M-20 752 C 280 715, 580 792, 900 750 S 1280 710, 1460 752" strokeWidth="1.7" opacity="0.34" />
        <path d="M-20 816 C 300 784, 620 854, 920 814 S 1300 780, 1460 816" strokeWidth="1.4" opacity="0.26" />
      </g>

      {/* Buried osteological bone & artifact outline revealed by the sweeping trowel */}
      <g className="anthro-reveal" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M1045 636 C 1030 626, 1028 606, 1044 600 C 1058 594, 1068 608, 1072 616 L1245 588 C 1252 576, 1266 568, 1279 578 C 1292 588, 1286 608, 1272 614 C 1282 624, 1277 642, 1262 642 C 1248 642, 1243 628, 1241 618 L1068 644 C 1064 656, 1052 664, 1040 656 C 1030 648, 1035 636, 1045 636 Z"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path d="M945 676 L986 648 L1010 680 L964 700 Z" fill="currentColor" fillOpacity="0.12" />
        <path d="M1275 688 L1312 666 L1328 696 L1292 710 Z" fill="currentColor" fillOpacity="0.1" opacity="0.8" />
      </g>

      {/* Prominent sweeping archaeological trowel */}
      <g className="anthro-trowel" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1115 546 L1192 522 L1144 588 Z" fill="currentColor" fillOpacity="0.24" />
        <path d="M1170 538 L1218 490" />
        <rect x="1218" y="468" width="18" height="36" rx="9" transform="rotate(45 1227 486)" fill="currentColor" fillOpacity="0.32" />
      </g>

      {/* Visible rising excavation dust puffs */}
      <g fill="currentColor">
        <circle className="anthro-dust d1" cx="1096" cy="586" r="7" />
        <circle className="anthro-dust d2" cx="1132" cy="596" r="5.5" />
        <circle className="anthro-dust d3" cx="1172" cy="582" r="8" />
        <circle className="anthro-dust d4" cx="1208" cy="598" r="6" />
        <circle className="anthro-dust d5" cx="1062" cy="598" r="5" />
      </g>

      {/* Survey compass rose on open left margin */}
      <g transform="translate(132 290)" stroke="currentColor" strokeWidth="1.7" opacity="0.54">
        <circle cx="0" cy="0" r="72" strokeDasharray="5 7" />
        <circle cx="0" cy="0" r="44" />
        <line x1="-90" y1="0" x2="90" y2="0" />
        <line x1="0" y1="-90" x2="0" y2="90" />
        <polygon points="0,-54 9,0 0,54 -9,0" fill="currentColor" fillOpacity="0.26" />
      </g>
    </svg>
  );
}

function BallisticsScene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-ballistics"
      fill="none"
    >
      {/* Barrel muzzle clearly framed in open upper-middle band (above shelf bay) */}
      <g stroke="currentColor" strokeWidth="2.2" opacity="0.62">
        <path d="M-10 218 H138 V254 H-10" fill="currentColor" fillOpacity="0.1" />
        <line x1="138" y1="214" x2="138" y2="258" strokeWidth="3.2" />
        <line x1="16" y1="236" x2="128" y2="236" strokeDasharray="10 7" opacity="0.7" />
        {/* Range scale along flight line */}
        <line x1="138" y1="236" x2="1265" y2="236" strokeDasharray="5 12" strokeWidth="1.5" opacity="0.48" />
        <line x1="138" y1="268" x2="138" y2="286" strokeWidth="1.6" />
        <line x1="390" y1="268" x2="390" y2="280" strokeWidth="1.3" />
        <line x1="640" y1="268" x2="640" y2="280" strokeWidth="1.3" />
        <line x1="890" y1="268" x2="890" y2="280" strokeWidth="1.3" />
        <line x1="1140" y1="268" x2="1140" y2="280" strokeWidth="1.3" />
      </g>

      {/* Bold concentric forensic target reticle in clear right-upper space */}
      <g transform="translate(1265 236)" stroke="currentColor" strokeWidth="1.9">
        <circle cx="0" cy="0" r="126" opacity="0.34" />
        <circle cx="0" cy="0" r="90" opacity="0.46" strokeDasharray="8 6" />
        <circle cx="0" cy="0" r="56" opacity="0.58" />
        <circle cx="0" cy="0" r="24" opacity="0.72" />
        <circle cx="0" cy="0" r="5" fill="currentColor" opacity="0.88" />
        <line x1="-148" y1="0" x2="-18" y2="0" opacity="0.44" />
        <line x1="18" y1="0" x2="148" y2="0" opacity="0.44" />
        <line x1="0" y1="-148" x2="0" y2="-18" opacity="0.44" />
        <line x1="0" y1="18" x2="0" y2="148" opacity="0.44" />

        {/* Vivid expanding impact shock rings */}
        <circle className="ballistics-ring r1" cx="0" cy="0" r="10" strokeWidth="2.8" />
        <circle className="ballistics-ring r2" cx="0" cy="0" r="10" strokeWidth="2.2" />
        <circle className="ballistics-flash" cx="0" cy="0" r="20" fill="currentColor" stroke="none" />
      </g>

      {/* Secondary lower-right subtle target silhouette framing the shelf */}
      <g transform="translate(1265 690)" stroke="currentColor" strokeWidth="1.4" opacity="0.3">
        <circle cx="0" cy="0" r="84" strokeDasharray="6 8" />
        <circle cx="0" cy="0" r="46" />
        <circle cx="0" cy="0" r="10" fill="currentColor" />
      </g>

      {/* Vivid muzzle flash at barrel exit */}
      <g transform="translate(138 236)">
        <ellipse className="ballistics-muzzle" cx="24" cy="0" rx="38" ry="18" fill="currentColor" />
      </g>

      {/* Streamlined high-contrast projectile with sleek velocity trail */}
      <g className="ballistics-bullet">
        <line x1="-160" y1="236" x2="-12" y2="236" stroke="currentColor" strokeWidth="2.4" opacity="0.72" strokeDasharray="28 10 8 10" />
        <path d="M-12 229 H10 C 24 229, 34 233.5, 38 236 C 34 238.5, 24 243, 10 243 H-12 Z" fill="currentColor" />
      </g>
    </svg>
  );
}

function CytogeneticsScene() {
  const rungs = Array.from({ length: 15 }, (_, i) => i);

  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-cyto"
      fill="none"
    >
      {/* Prominent glowing DNA double helix down the right side */}
      <g transform="translate(1285 60)" className="cyto-helix">
        <path
          d="M-48 0 C 70 84, -70 168, 48 252 S -70 420, 48 504 S -70 672, 48 756"
          stroke="currentColor"
          strokeWidth="3.2"
          opacity="0.62"
          strokeLinecap="round"
        />
        <path
          d="M48 0 C -70 84, 70 168, -48 252 S 70 420, -48 504 S 70 672, -48 756"
          stroke="currentColor"
          strokeWidth="3.2"
          opacity="0.48"
          strokeLinecap="round"
        />
        {rungs.map((i) => {
          const y = 26 + i * 50;
          const wave = Math.sin(i * 0.85) * 44;
          return (
            <g
              key={i}
              className="cyto-rung"
              style={{ animationDelay: `${(i * 0.24).toFixed(2)}s` }}
            >
              <line
                x1={-wave}
                y1={y}
                x2={wave}
                y2={y}
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <circle cx={-wave} cy={y} r="4" fill="currentColor" />
              <circle cx={wave} cy={y} r="4" fill="currentColor" />
            </g>
          );
        })}
      </g>

      {/* Secondary floating X-chromosome on open left margin */}
      <g transform="translate(128 620)" className="cyto-chromo" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
        <path d="M-34 -76 C -14 -18, -14 18, -36 76" opacity="0.5" />
        <path d="M34 -76 C 14 -18, 14 18, 36 76" opacity="0.5" />
        <line x1="-14" y1="0" x2="14" y2="0" opacity="0.62" />
        <line x1="-24" y1="-38" x2="-16" y2="-38" strokeWidth="4" opacity="0.42" />
        <line x1="16" y1="40" x2="25" y2="40" strokeWidth="4" opacity="0.42" />
      </g>
    </svg>
  );
}

function ToxicologyScene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-tox"
      fill="none"
    >
      <g transform="translate(1250 560) scale(1.18)" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-24 -146 H24 M-18 -146 V-66 L-88 70 A 20 20 0 0 0 -70 98 H70 A 20 20 0 0 0 88 70 L18 -66 V-146" opacity="0.58" />
        <path d="M-56 16 Q -24 2, 0 16 T 56 16 L76 58 A 14 14 0 0 1 64 78 H-64 A 14 14 0 0 1 -76 58 Z" fill="currentColor" fillOpacity="0.2" strokeOpacity="0.58" />

        <circle className="tox-bubble b1" cx="-22" cy="40" r="7" />
        <circle className="tox-bubble b2" cx="18" cy="54" r="5" />
        <circle className="tox-bubble b3" cx="-2" cy="-22" r="6" />
        <circle className="tox-bubble b4" cx="-8" cy="-98" r="8" />
        <circle className="tox-bubble b5" cx="12" cy="-162" r="9" />
        <circle className="tox-bubble b6" cx="-26" cy="-190" r="6" />
      </g>

      {/* Titration pipette & falling droplet on left margin */}
      <g transform="translate(128 240)" stroke="currentColor" strokeWidth="2.2" opacity="0.58">
        <path d="M-18 -68 H18 L8 -22 H-8 Z" fill="currentColor" fillOpacity="0.14" />
        <circle className="tox-drop" cx="0" cy="-6" r="6" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

function Sem2Scene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-sem2"
      fill="none"
    >
      <g transform="translate(1245 500) scale(1.22)" stroke="currentColor" strokeWidth="2.2">
        <polygon points="0,-108 98,-26 60,96 -60,96 -98,-26" opacity="0.56" fill="currentColor" fillOpacity="0.12" />
        <path d="M0 -108 L-26 2 L0 96 L26 2 Z" opacity="0.42" />
        <line x1="-98" y1="-26" x2="98" y2="-26" opacity="0.34" />
        <line className="sem2-ray" x1="-300" y1="-72" x2="-40" y2="-10" strokeWidth="2.8" />
        <line className="sem2-ray r2" x1="40" y1="-10" x2="260" y2="68" strokeWidth="2.4" />
        <line className="sem2-ray r3" x1="40" y1="-10" x2="260" y2="-48" strokeWidth="2" />
        <line className="sem2-ray r4" x1="40" y1="-10" x2="250" y2="14" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

function BooksScene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-books"
      fill="none"
    >
      <g transform="translate(1240 540) scale(1.2)" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
        <path d="M-112 46 C -65 22, -25 24, 0 46 C 25 24, 65 22, 112 46 V-56 C 65 -76, 25 -74, 0 -52 C -25 -74, -65 -76, -112 -56 Z" opacity="0.54" fill="currentColor" fillOpacity="0.12" />
        <line x1="0" y1="-52" x2="0" y2="46" opacity="0.6" />
        <path d="M-84 -24 H-22 M-84 -4 H-28 M-84 16 H-34" strokeWidth="1.6" opacity="0.34" />
        <path className="books-page" d="M0 -52 C 25 -76, 65 -76, 100 -54 V44 C 65 22, 25 22, 0 46 Z" fill="currentColor" fillOpacity="0.18" />
      </g>
    </svg>
  );
}

function GeneralScene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-general"
      fill="none"
    >
      <g stroke="currentColor" strokeWidth="2">
        <line className="general-scan" x1="40" y1="200" x2="1400" y2="200" strokeWidth="2.4" />
        <circle cx="1265" cy="520" r="108" opacity="0.38" strokeDasharray="6 9" />
        <circle cx="1265" cy="520" r="68" opacity="0.46" />
        <circle cx="1265" cy="520" r="28" opacity="0.54" />
      </g>
    </svg>
  );
}

function ExplosivesScene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-explosives"
      fill="none"
    >
      <g transform="translate(1250 480)" stroke="currentColor" strokeWidth="2">
        <circle cx="0" cy="0" r="138" opacity="0.3" strokeDasharray="8 8" />
        <circle className="ballistics-ring r1" cx="0" cy="0" r="22" strokeWidth="2.6" />
        <circle className="ballistics-ring r2" cx="0" cy="0" r="22" strokeWidth="2" />
        <polygon
          points="0,-108 18,-36 92,-62 40,0 88,68 18,40 0,108 -18,40 -88,68 -40,0 -92,-62 -18,-36"
          fill="currentColor"
          fillOpacity="0.16"
          strokeWidth="2.2"
        />
        <circle cx="0" cy="0" r="10" fill="currentColor" opacity="0.8" />
      </g>
    </svg>
  );
}

function CyberScene() {
  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-cyber"
      fill="none"
    >
      <g stroke="currentColor" strokeWidth="1.8" opacity="0.52">
        <rect x="1080" y="340" width="270" height="190" rx="22" fill="currentColor" fillOpacity="0.06" />
        <line x1="1116" y1="396" x2="1310" y2="396" />
        <line x1="1116" y1="432" x2="1272" y2="432" />
        <line x1="1116" y1="468" x2="1296" y2="468" />
        <circle cx="1296" cy="500" r="5" fill="currentColor" />
        <line className="general-scan" x1="1080" y1="355" x2="1350" y2="355" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

export function CollectionBackdrop({ collectionId }: CollectionBackdropProps) {
  if (!collectionId || collectionId === 'all') return null;

  let scene = <GeneralScene />;
  if (collectionId === 'Anthropology') scene = <AnthropologyScene />;
  else if (collectionId === 'Ballistics') scene = <BallisticsScene />;
  else if (collectionId === 'Cytogenetics & DNA') scene = <CytogeneticsScene />;
  else if (collectionId === 'Toxicology & Drugs') scene = <ToxicologyScene />;
  else if (collectionId === 'Chemistry & Trace') scene = <Sem2Scene />;
  else if (collectionId === 'Explosives & Arson') scene = <ExplosivesScene />;
  else if (collectionId === 'Cyber & Documents') scene = <CyberScene />;
  else if (collectionId === 'Books') scene = <BooksScene />;

  return (
    <div key={collectionId} className="collection-backdrop" aria-hidden="true">
      {scene}
    </div>
  );
}
