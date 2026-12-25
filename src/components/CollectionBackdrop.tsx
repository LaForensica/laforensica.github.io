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
      {/* Subtle archaeological excavation grid trench along lower-right & left margins */}
      <g stroke="currentColor" strokeWidth="1" opacity="0.22">
        <path d="M980 650 L1390 650 L1420 880 L940 880 Z" strokeDasharray="6 6" />
        <line x1="1080" y1="650" x2="1062" y2="880" strokeDasharray="4 6" />
        <line x1="1185" y1="650" x2="1185" y2="880" strokeDasharray="4 6" />
        <line x1="1290" y1="650" x2="1308" y2="880" strokeDasharray="4 6" />
        <line x1="965" y1="730" x2="1405" y2="730" strokeDasharray="4 6" />
        <line x1="952" y1="808" x2="1414" y2="808" strokeDasharray="4 6" />
      </g>

      {/* Stratigraphic soil layers flowing gently across the bottom */}
      <g stroke="currentColor" strokeLinecap="round">
        <path d="M-20 790 C 260 760, 560 825, 880 785 S 1260 755, 1460 790" strokeWidth="1.2" opacity="0.24" />
        <path d="M-20 835 C 280 805, 580 865, 900 830 S 1280 800, 1460 835" strokeWidth="1.1" opacity="0.2" />
        <path d="M-20 880 C 300 855, 620 905, 920 875 S 1300 850, 1460 880" strokeWidth="1" opacity="0.16" />
      </g>

      {/* Minimal buried artifact & bone outline gradually revealed during digging cycle */}
      <g className="anthro-reveal" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Stylized skull-less osteological femur / field bone line */}
        <path d="M1115 796 C 1106 790, 1104 778, 1114 774 C 1122 771, 1127 779, 1129 784 L1232 768 C 1236 761, 1244 756, 1252 762 C 1260 768, 1256 779, 1248 782 C 1254 788, 1251 798, 1242 798 C 1234 798, 1231 790, 1230 784 L1128 800 C 1126 807, 1119 812, 1112 807 C 1106 802, 1109 796, 1115 796 Z" />
        {/* Delicate ceramic shard & caliper arc */}
        <path d="M1045 818 L1068 802 L1082 820 L1056 832 Z" opacity="0.65" />
      </g>

      {/* Minimalist excavation trowel sweeping gently over the grid layer */}
      <g className="anthro-trowel" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1160 732 L1204 718 L1176 756 Z" fill="currentColor" fillOpacity="0.1" />
        <path d="M1191 728 L1220 700" />
        <rect x="1220" y="688" width="12" height="22" rx="6" transform="rotate(45 1226 699)" fill="currentColor" fillOpacity="0.14" />
      </g>

      {/* Soft rising dust puffs dislodged by the trowel */}
      <g fill="currentColor">
        <circle className="anthro-dust d1" cx="1152" cy="756" r="4" />
        <circle className="anthro-dust d2" cx="1174" cy="762" r="3" />
        <circle className="anthro-dust d3" cx="1196" cy="754" r="4.5" />
        <circle className="anthro-dust d4" cx="1215" cy="764" r="3.2" />
      </g>

      {/* Left-margin compass/survey crosshair */}
      <g transform="translate(115 290)" stroke="currentColor" strokeWidth="1.2" opacity="0.28">
        <circle cx="0" cy="0" r="56" strokeDasharray="3 6" />
        <circle cx="0" cy="0" r="34" />
        <line x1="-70" y1="0" x2="70" y2="0" />
        <line x1="0" y1="-70" x2="0" y2="70" />
        <polygon points="0,-42 6,0 0,42 -6,0" fill="currentColor" fillOpacity="0.18" />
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
      {/* Subtle barrel muzzle outline on far left margin */}
      <g stroke="currentColor" strokeWidth="1.4" opacity="0.26">
        <path d="M-10 434 H122 V458 H-10" />
        <line x1="122" y1="434" x2="122" y2="458" strokeWidth="2.2" />
        <line x1="12" y1="446" x2="112" y2="446" strokeDasharray="8 6" opacity="0.6" />
        {/* Faint measurement tick scale */}
        <line x1="122" y1="474" x2="122" y2="486" />
        <line x1="360" y1="474" x2="360" y2="482" />
        <line x1="600" y1="474" x2="600" y2="482" />
        <line x1="840" y1="474" x2="840" y2="482" />
        <line x1="1080" y1="474" x2="1080" y2="482" />
        <line x1="122" y1="446" x2="1290" y2="446" strokeDasharray="3 10" opacity="0.32" />
      </g>

      {/* Concentric forensic target reticle on right margin */}
      <g transform="translate(1290 446)" stroke="currentColor" strokeWidth="1.3">
        <circle cx="0" cy="0" r="108" opacity="0.16" />
        <circle cx="0" cy="0" r="76" opacity="0.24" strokeDasharray="6 6" />
        <circle cx="0" cy="0" r="46" opacity="0.32" />
        <circle cx="0" cy="0" r="18" opacity="0.4" />
        <circle cx="0" cy="0" r="3" fill="currentColor" opacity="0.55" />
        <line x1="-126" y1="0" x2="-16" y2="0" opacity="0.25" />
        <line x1="16" y1="0" x2="126" y2="0" opacity="0.25" />
        <line x1="0" y1="-126" x2="0" y2="-16" opacity="0.25" />
        <line x1="0" y1="16" x2="0" y2="126" opacity="0.25" />

        {/* Repeating impact shock rings when bullet hits bullseye */}
        <circle className="ballistics-ring r1" cx="0" cy="0" r="8" strokeWidth="1.6" />
        <circle className="ballistics-ring r2" cx="0" cy="0" r="8" strokeWidth="1.2" />
        <circle className="ballistics-flash" cx="0" cy="0" r="14" fill="currentColor" stroke="none" />
      </g>

      {/* Subtle muzzle pulse at barrel exit */}
      <g transform="translate(122 446)">
        <ellipse className="ballistics-muzzle" cx="14" cy="0" rx="22" ry="11" fill="currentColor" />
      </g>

      {/* Traveling streamlined projectile & delicate vapor trail */}
      <g className="ballistics-bullet">
        <line x1="-90" y1="446" x2="-8" y2="446" stroke="currentColor" strokeWidth="1.4" opacity="0.55" strokeDasharray="16 6 4 6" />
        <path d="M-8 442 H6 C 14 442, 20 444.5, 22 446 C 20 447.5, 14 450, 6 450 H-8 Z" fill="currentColor" />
      </g>
    </svg>
  );
}

function CytogeneticsScene() {
  const rungs = Array.from({ length: 14 }, (_, i) => i);

  return (
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="coll-bg-svg scene-cyto"
      fill="none"
    >
      {/* Gently breathing DNA double helix along right margin */}
      <g transform="translate(1295 80)" className="cyto-helix">
        <path
          className="cyto-strand-a"
          d="M-38 0 C 56 85, -56 170, 38 255 S -56 425, 38 510 S -56 680, 38 765"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.34"
          strokeLinecap="round"
        />
        <path
          className="cyto-strand-b"
          d="M38 0 C -56 85, 56 170, -38 255 S 56 425, -38 510 S 56 680, -38 765"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.26"
          strokeLinecap="round"
        />
        {rungs.map((i) => {
          const y = 26 + i * 52;
          const wave = Math.sin(i * 0.85) * 34;
          return (
            <g
              key={i}
              className="cyto-rung"
              style={{ animationDelay: `${(i * 0.28).toFixed(2)}s` }}
            >
              <line
                x1={-wave}
                y1={y}
                x2={wave}
                y2={y}
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              <circle cx={-wave} cy={y} r="2.6" fill="currentColor" />
              <circle cx={wave} cy={y} r="2.6" fill="currentColor" />
            </g>
          );
        })}
      </g>

      {/* Faint secondary X-chromosome silhouette on left margin */}
      <g transform="translate(112 690)" className="cyto-chromo" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M-24 -54 C -10 -12, -10 12, -26 54" opacity="0.24" />
        <path d="M24 -54 C 10 -12, 10 12, 26 54" opacity="0.24" />
        <line x1="-10" y1="0" x2="10" y2="0" opacity="0.3" />
        <line x1="-16" y1="-26" x2="-12" y2="-26" strokeWidth="2.4" opacity="0.22" />
        <line x1="12" y1="28" x2="17" y2="28" strokeWidth="2.4" opacity="0.22" />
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
      <g transform="translate(1250 560)" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Minimalist Erlenmeyer assay flask */}
        <path d="M-22 -140 H22 M-16 -140 V-65 L-84 68 A 18 18 0 0 0 -68 94 H68 A 18 18 0 0 0 84 68 L16 -65 V-140" opacity="0.28" />
        <path d="M-54 14 Q -24 2, 0 14 T 54 14 L74 56 A 14 14 0 0 1 62 76 H-62 A 14 14 0 0 1 -74 56 Z" fill="currentColor" fillOpacity="0.1" strokeOpacity="0.28" />

        {/* Rising vapor/assay bubbles */}
        <circle className="tox-bubble b1" cx="-18" cy="40" r="5" />
        <circle className="tox-bubble b2" cx="14" cy="52" r="3.6" />
        <circle className="tox-bubble b3" cx="0" cy="-20" r="4.2" />
        <circle className="tox-bubble b4" cx="-4" cy="-95" r="5.5" />
        <circle className="tox-bubble b5" cx="8" cy="-160" r="6.2" />
      </g>
      {/* Subtle falling titration drop on upper-left */}
      <g transform="translate(120 260)" stroke="currentColor" strokeWidth="1.3" opacity="0.26">
        <path d="M-12 -50 H12 L6 -18 H-6 Z" />
        <circle className="tox-drop" cx="0" cy="-4" r="3.8" fill="currentColor" stroke="none" />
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
      {/* Minimal isotropic mineral prism + refracted light ray */}
      <g transform="translate(1265 560)" stroke="currentColor" strokeWidth="1.4">
        <polygon points="0,-105 94,-24 58,92 -58,92 -94,-24" opacity="0.24" fill="currentColor" fillOpacity="0.05" />
        <path d="M0 -105 L-24 2 L0 92 L24 2 Z" opacity="0.18" />
        <line x1="-94" y1="-24" x2="94" y2="-24" opacity="0.16" />
        <line className="sem2-ray" x1="-220" y1="-55" x2="-40" y2="-10" opacity="0.34" strokeWidth="1.6" />
        <line className="sem2-ray r2" x1="40" y1="-10" x2="210" y2="52" opacity="0.28" strokeWidth="1.4" />
        <line className="sem2-ray r3" x1="40" y1="-10" x2="215" y2="-38" opacity="0.2" strokeWidth="1.1" />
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
      {/* Minimal open reference volume with gently arcing page turn */}
      <g transform="translate(1260 610)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M-110 42 C -65 20, -25 22, 0 42 C 25 22, 65 20, 110 42 V-55 C 65 -74, 25 -72, 0 -52 C -25 -72, -65 -74, -110 -55 Z" opacity="0.24" fill="currentColor" fillOpacity="0.05" />
        <line x1="0" y1="-52" x2="0" y2="42" opacity="0.28" />
        <path className="books-page" d="M0 -52 C 25 -74, 65 -74, 96 -52 V40 C 65 20, 25 20, 0 42 Z" opacity="0.34" fill="currentColor" fillOpacity="0.06" />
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
      <g stroke="currentColor" strokeWidth="1.2">
        <line className="general-scan" x1="80" y1="220" x2="1360" y2="220" opacity="0.24" />
        <circle cx="1270" cy="560" r="88" opacity="0.16" strokeDasharray="4 8" />
        <circle cx="1270" cy="560" r="56" opacity="0.2" />
      </g>
    </svg>
  );
}

export function CollectionBackdrop({ collectionId }: CollectionBackdropProps) {
  if (!collectionId || collectionId === 'all') return null;

  let scene = <GeneralScene />;
  if (collectionId === 'Anthropology (1)') scene = <AnthropologyScene />;
  else if (collectionId === 'Ballistics (1)') scene = <BallisticsScene />;
  else if (collectionId === 'Cytogenetics Semester 3 (1)') scene = <CytogeneticsScene />;
  else if (collectionId === 'Toxicology (1)') scene = <ToxicologyScene />;
  else if (collectionId === 'Sem-2 (1)') scene = <Sem2Scene />;
  else if (collectionId === 'Books') scene = <BooksScene />;

  return (
    <div key={collectionId} className="collection-backdrop" aria-hidden="true">
      {scene}
    </div>
  );
}
