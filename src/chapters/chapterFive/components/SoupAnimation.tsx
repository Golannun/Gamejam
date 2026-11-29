'use client';

import type { ActionId, ActorId } from '../chapterFiveData';

function Bowl({ className = '' }: { className?: string }) {
  return (
    <svg className={`cf-bowl-svg ${className}`} viewBox="0 0 90 60" aria-hidden="true">
      <defs>
        <linearGradient id="cf-bowl-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d8578" />
          <stop offset="1" stopColor="#4c453c" />
        </linearGradient>
        <radialGradient id="cf-bowl-soup" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#e8d9b6" />
          <stop offset="0.7" stopColor="#c9b184" />
          <stop offset="1" stopColor="#9e8a5c" />
        </radialGradient>
      </defs>
      <path d="M6 22 Q10 52 45 54 Q80 52 84 22 Z" fill="url(#cf-bowl-body)" stroke="#26211c" strokeWidth="1.5" />
      <ellipse cx="45" cy="22" rx="39" ry="10" fill="url(#cf-bowl-soup)" stroke="#5c5040" strokeWidth="1" />
      <path d="M16 30 Q20 44 30 47" stroke="#ffffff22" strokeWidth="3" fill="none" />
      <g className="cf-bowl-steam">
        <path d="M32 12 q4 -6 0 -12" stroke="#e8dcc466" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M46 10 q5 -7 0 -14" stroke="#e8dcc488" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M60 12 q4 -6 0 -12" stroke="#e8dcc155" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function SoupAnimation({
  offered,
  action,
  nonce,
}: {
  offered: [ActorId, ActorId] | null;
  action: ActionId | null;
  nonce: string;
}) {
  const soupAction = action === 'soup-force-jin' || action === 'soup-drink-lin' || action === 'soup-drink-gu' ? action : null;
  return (
    <div className="cf-soup-layer" aria-hidden="true">
      {offered && offered.map((actor) => (
        <div key={`rest-${actor}`} className={`cf-bowl-rest cf-at-${actor}${soupAction && soupAction.endsWith(actor) ? ' cf-bowl-hidden' : ''}`}>
          <Bowl />
        </div>
      ))}
      {soupAction && (
        <div key={`${soupAction}-${nonce}`} className={`cf-soup-action cf-soup-${soupAction}`}>
          <div className="cf-soup-fly">
            <Bowl className="cf-bowl-big" />
          </div>
          <div className="cf-soup-splash" />
          <div className="cf-soup-drop" />
        </div>
      )}
    </div>
  );
}
