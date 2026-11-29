import type { ActorId, Expression, PortraitId } from '../chapterFiveData';

const INK = '#3a2a24';

type BrowKind = 'flat' | 'sad' | 'angry' | 'raised';
type EyeKind = 'dot' | 'arc' | 'narrow' | 'wide';
type MouthKind = 'flat' | 'smile' | 'sad' | 'open' | 'wide' | 'grim' | 'bitter';

const faceMap: Record<Expression, { brow: BrowKind; eye: EyeKind; mouth: MouthKind }> = {
  neutral: { brow: 'flat', eye: 'dot', mouth: 'flat' },
  smile: { brow: 'raised', eye: 'arc', mouth: 'smile' },
  sad: { brow: 'sad', eye: 'dot', mouth: 'sad' },
  surprised: { brow: 'raised', eye: 'wide', mouth: 'open' },
  serious: { brow: 'angry', eye: 'narrow', mouth: 'flat' },
  angry: { brow: 'angry', eye: 'narrow', mouth: 'grim' },
  bitter: { brow: 'sad', eye: 'narrow', mouth: 'bitter' },
  fearful: { brow: 'raised', eye: 'wide', mouth: 'wide' },
  hate: { brow: 'angry', eye: 'narrow', mouth: 'grim' },
};

function Brows({ kind }: { kind: BrowKind }) {
  const line = { stroke: INK, strokeWidth: 1.5, strokeLinecap: 'round' as const, fill: 'none' };
  if (kind === 'sad') {
    return (<>
      <path d="M-9.5 -3.5 L-2.5 -6.5" {...line} />
      <path d="M2.5 -6.5 L9.5 -3.5" {...line} />
    </>);
  }
  if (kind === 'angry') {
    return (<>
      <path d="M-9.5 -7 L-2.5 -4" {...line} />
      <path d="M2.5 -4 L9.5 -7" {...line} />
    </>);
  }
  if (kind === 'raised') {
    return (<>
      <path d="M-9.5 -6.5 L-2.5 -7.5" {...line} />
      <path d="M2.5 -7.5 L9.5 -6.5" {...line} />
    </>);
  }
  return (<>
    <path d="M-9.5 -5 L-2.5 -5" {...line} />
    <path d="M2.5 -5 L9.5 -5" {...line} />
  </>);
}

function Eyes({ kind }: { kind: EyeKind }) {
  if (kind === 'arc') {
    return (<>
      <path d="M-9 0 q3 -3.5 6 0" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M3 0 q3 -3.5 6 0" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
    </>);
  }
  if (kind === 'narrow') {
    return (<>
      <path d="M-9 0 h6" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M3 0 h6" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </>);
  }
  if (kind === 'wide') {
    return (<>
      <circle cx="-6" cy="0" r="2.8" fill="#f6efe6" stroke={INK} strokeWidth="0.8" />
      <circle cx="6" cy="0" r="2.8" fill="#f6efe6" stroke={INK} strokeWidth="0.8" />
      <circle cx="-6" cy="0.3" r="1.2" fill={INK} />
      <circle cx="6" cy="0.3" r="1.2" fill={INK} />
    </>);
  }
  return (<>
    <ellipse cx="-6" cy="0" rx="1.7" ry="2.1" fill={INK} />
    <ellipse cx="6" cy="0" rx="1.7" ry="2.1" fill={INK} />
  </>);
}

function Mouth({ kind }: { kind: MouthKind }) {
  const line = { stroke: INK, strokeWidth: 1.4, strokeLinecap: 'round' as const, fill: 'none' };
  switch (kind) {
    case 'smile':
      return <path d="M-5 4.5 q5 5 10 0" {...line} />;
    case 'sad':
      return <path d="M-4 7.5 q4 -4 8 0" {...line} />;
    case 'open':
      return <ellipse cx="0" cy="6.5" rx="2.3" ry="3" fill={INK} opacity="0.85" />;
    case 'wide':
      return <ellipse cx="0" cy="7" rx="3" ry="3.6" fill={INK} opacity="0.85" />;
    case 'grim':
      return <path d="M-4.5 6 L4.5 7.5" {...line} />;
    case 'bitter':
      return <path d="M-4.5 6.5 q2.2 2 4.5 0 q2.2 -2 4.5 0" {...line} />;
    default:
      return <path d="M-4 6 L4 6" {...line} />;
  }
}

function Face({ expression }: { expression: Expression }) {
  const config = faceMap[expression] ?? faceMap.neutral;
  return (<g>
    <Brows kind={config.brow} />
    <Eyes kind={config.eye} />
    <Mouth kind={config.mouth} />
  </g>);
}

const skin: Record<ActorId, string> = {
  mengpo: '#f2d9c0',
  lin: '#f0d3b5',
  jin: '#e8c39a',
  gu: '#e2c19c',
  elder: '#e5cdb4',
};

function HairBack({ actor }: { actor: ActorId }) {
  if (actor === 'lin') return <path d="M43 22 Q60 6 77 22 L84 96 Q60 108 36 96 Z" fill="#332b28" />;
  if (actor === 'mengpo') return (<>
    <circle cx="41" cy="15" r="7" fill="#4a3228" />
    <circle cx="79" cy="15" r="7" fill="#4a3228" />
  </>);
  if (actor === 'elder') return <path d="M44 36 Q52 24 62 28 L66 62 L44 60 Z" fill="#cfc9bd" />;
  return null;
}

function HairFront({ actor }: { actor: ActorId }) {
  if (actor === 'mengpo') return <path d="M43 30 Q44 12 60 12 Q76 12 77 30 Q70 22 60 22 Q50 22 43 30 Z" fill="#4a3228" />;
  if (actor === 'lin') return <path d="M43 28 Q44 10 60 10 Q76 10 77 28 Q68 18 60 18 Q52 18 43 28 Z" fill="#332b28" />;
  if (actor === 'jin') return (<>
    <ellipse cx="60" cy="22" rx="21" ry="8" fill="#3a3129" />
    <path d="M46 20 Q47 6 60 6 Q73 6 74 20 Z" fill="#3a3129" />
    <path d="M50 16 h20" stroke="#c9a45c" strokeWidth="2" />
  </>);
  if (actor === 'gu') return <path d="M44 26 Q46 10 60 10 Q74 10 76 26 Q66 16 60 16 Q54 16 44 26 Z" fill="#26282e" />;
  return <path d="M44 32 Q46 20 54 18 L58 30 Q50 28 44 32 Z" fill="#cfc9bd" />;
}

function Head({ actor, expression, cy = 34, r = 17 }: { actor: ActorId; expression: Expression; cy?: number; r?: number }) {
  return (<g>
    <HairBack actor={actor} />
    <circle cx="60" cy={cy} r={r} fill={skin[actor]} />
    <HairFront actor={actor} />
    <g transform={`translate(60 ${cy + 2})`}>
      <Face expression={expression} />
    </g>
  </g>);
}

function Body({ actor }: { actor: ActorId }) {
  if (actor === 'mengpo') {
    return (<g>
      <path d="M38 58 Q60 48 82 58 L94 208 Q60 224 26 208 Z" fill="#9e6552" />
      <path d="M50 56 L60 76 L70 56" fill="none" stroke="#e6cba8" strokeWidth="4" />
      <path d="M26 208 Q60 224 94 208 L96 218 Q60 234 24 218 Z" fill="#7c4b3e" />
      <path d="M86 108 L98 66" stroke="#8a5a3a" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="100" cy="60" rx="9" ry="6" fill="#c9a45c" />
      <ellipse cx="100" cy="58" rx="7" ry="4" fill="#e3b86f" opacity="0.9" />
    </g>);
  }
  if (actor === 'lin') {
    return (<g>
      <path d="M40 56 Q60 48 80 56 L86 130 L34 130 Z" fill="#65766c" />
      <path d="M34 130 L86 130 L96 214 Q60 228 24 214 Z" fill="#4a544c" />
      <path d="M40 60 L74 150" stroke="#7a5c48" strokeWidth="5" />
      <rect x="70" y="144" width="20" height="16" rx="3" fill="#7a5c48" />
      <path d="M40 96 Q34 120 44 132" fill="none" stroke="#65766c" strokeWidth="12" strokeLinecap="round" />
      <path d="M80 96 Q86 120 76 132" fill="none" stroke="#65766c" strokeWidth="12" strokeLinecap="round" />
      <g transform="translate(60 138) rotate(-4)">
        <rect x="-11" y="-9" width="22" height="16" rx="1.5" fill="#efe8da" />
        <rect x="-8" y="-6" width="16" height="10" fill="#b7aa94" />
      </g>
    </g>);
  }
  if (actor === 'jin') {
    return (<g>
      <path d="M28 60 Q60 46 92 60 L104 212 Q60 230 16 212 Z" fill="#4c4436" />
      <path d="M48 56 L60 80 L72 56" fill="none" stroke="#c9a45c" strokeWidth="3" />
      <path d="M34 120 Q60 112 86 120" fill="none" stroke="#c9a45c" strokeWidth="2" />
      <circle cx="82" cy="150" r="7" fill="#c9a45c" />
      <circle cx="82" cy="150" r="3" fill="#7c5f2e" />
      <path d="M40 96 Q32 130 44 148" fill="none" stroke="#4c4436" strokeWidth="14" strokeLinecap="round" />
      <path d="M82 96 Q92 128 78 146" fill="none" stroke="#4c4436" strokeWidth="14" strokeLinecap="round" />
    </g>);
  }
  if (actor === 'gu') {
    return (<g>
      <path d="M38 56 Q60 46 82 56 L88 140 L32 140 Z" fill="#5b6470" />
      <path d="M32 140 L88 140 L92 218 Q60 230 28 218 Z" fill="#3a3f47" />
      <path d="M42 58 Q60 70 78 58 L74 74 Q60 82 46 74 Z" fill="#7f8b96" />
      <path d="M60 80 L60 140" stroke="#2f333a" strokeWidth="4" />
      <path d="M40 96 Q32 128 42 146" fill="none" stroke="#5b6470" strokeWidth="12" strokeLinecap="round" />
      <path d="M80 96 Q90 126 78 144" fill="none" stroke="#5b6470" strokeWidth="12" strokeLinecap="round" />
    </g>);
  }
  return (<g>
    <path d="M36 66 Q54 52 74 60 L82 142 L30 142 Z" fill="#8a8378" />
    <path d="M30 142 L82 142 L88 216 Q56 228 24 216 Z" fill="#6f6a62" />
    <path d="M44 60 Q52 72 66 66" fill="none" stroke="#a39c90" strokeWidth="4" />
    <path d="M38 100 Q30 132 40 150" fill="none" stroke="#8a8378" strokeWidth="11" strokeLinecap="round" />
    <path d="M78 100 Q88 130 76 148" fill="none" stroke="#8a8378" strokeWidth="11" strokeLinecap="round" />
    <path d="M96 150 L96 226" stroke="#7a5c48" strokeWidth="4" strokeLinecap="round" />
  </g>);
}

export function CharacterSprite({
  actor,
  expression = 'neutral',
  faded = false,
  walking = false,
  label,
}: {
  actor: ActorId;
  expression?: Expression;
  faded?: boolean;
  walking?: boolean;
  label?: string;
}) {
  const scale = actor === 'mengpo' ? 0.88 : actor === 'elder' ? 0.92 : 1;
  return (
    <svg
      className={`cf-figure${faded ? ' cf-figure-faded' : ''}${walking ? ' cf-figure-walking' : ''}`}
      viewBox="0 0 120 260"
      role="img"
      aria-label={label ?? actor}
    >
      <ellipse cx="60" cy="248" rx="34" ry="7" fill="#0d0b10" opacity="0.45" />
      {actor === 'jin' ? (
        <image href="./art-test/jin-standing.png" x="0" y="0" width="120" height="248" preserveAspectRatio="xMidYMax meet"/>
      ) : <g transform={`translate(${60 - 60 * scale} ${252 - 252 * scale}) scale(${scale})`}>
        <Head actor={actor} expression={expression} />
        <Body actor={actor} />
      </g>}
    </svg>
  );
}

export function CharacterPortrait({ actor, expression = 'neutral' }: { actor: PortraitId; expression?: Expression }) {
  if (actor === 'jin') {
    return <svg className="cf-portrait-svg" viewBox="0 0 160 210" aria-hidden="true">
      <image href="./art-test/jin-portrait.png" width="160" height="210" preserveAspectRatio="xMidYMin slice"/>
    </svg>;
  }
  return (
    <svg className="cf-portrait-svg" viewBox="0 0 160 210" aria-hidden="true">
      <g transform="translate(80 96)">
        <g transform="scale(2.5)">
          <g transform="translate(-60 -34)">
            <HairBack actor={actor} />
            <circle cx="60" cy="34" r="17" fill={skin[actor]} />
            <HairFront actor={actor} />
            <g transform="translate(60 36)">
              <Face expression={expression} />
            </g>
          </g>
        </g>
      </g>
      <path d="M18 210 Q22 150 60 136 Q80 128 100 136 Q138 150 142 210 Z" fill={robeColor(actor)} />
      <path d={actor === 'mengpo' ? 'M68 134 L80 156 L92 134' : actor === 'gu' ? 'M62 132 Q80 146 98 132' : 'M66 134 L80 154 L94 134'} fill="none" stroke="#e6cba8" strokeWidth="5" opacity="0.8" />
    </svg>
  );
}

function robeColor(actor: PortraitId) {
  if (actor === 'mengpo') return '#9e6552';
  if (actor === 'lin') return '#65766c';
  if (actor === 'jin') return '#4c4436';
  if (actor === 'gu') return '#5b6470';
  return '#8a8378';
}
