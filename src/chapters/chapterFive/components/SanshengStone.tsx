'use client';

import type { Winner } from '../chapterFiveData';
import { winnerName } from '../chapterFiveData';

export type StoneState = 'hidden' | 'appeared' | 'highlight';

const order: Winner[] = ['lin', 'jin', 'gu'];

export default function SanshengStone({ state, winner }: { state: StoneState; winner: Winner }) {
  return (
    <div className={`cf-stone-wrap cf-stone-${state}`} aria-label="三生石">
      <div className="cf-stone-glow" />
      <svg className="cf-stone-svg" viewBox="0 0 220 300" role="img" aria-label={`三生石：最终裁定 ${winnerName[winner]}`}>
        <defs>
          <linearGradient id="cf-stone-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4d4a52" />
            <stop offset="0.55" stopColor="#37343d" />
            <stop offset="1" stopColor="#232128" />
          </linearGradient>
          <linearGradient id="cf-stone-rune" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe9b0" />
            <stop offset="1" stopColor="#e3b86f" />
          </linearGradient>
        </defs>
        <path d="M60 292 L48 120 Q46 60 110 52 Q174 60 172 120 L160 292 Z" fill="url(#cf-stone-body)" stroke="#0f0e13" strokeWidth="2" />
        <path d="M70 268 L62 130 Q60 88 110 80 Q160 88 158 130 L150 268 Z" fill="#2c2a33" opacity="0.7" />
        <path d="M84 96 h52 M78 236 h64" stroke="#e3b86f" strokeWidth="1.4" opacity="0.5" />
        <text x="110" y="112" textAnchor="middle" className="cf-stone-rune-title">三生石</text>
        {order.map((id, index) => {
          const y = 150 + index * 36;
          const isWinner = state === 'highlight' && id === winner;
          return (
            <g key={id} className={`cf-stone-name${state === 'highlight' ? (isWinner ? ' is-winner' : ' is-dim') : ''}`} style={{ ['--name-index' as string]: index }}>
              <rect x="62" y={y - 14} width="96" height="26" rx="2" fill={isWinner ? 'url(#cf-stone-rune)' : '#1d1b22'} opacity={isWinner ? 0.24 : 0.82} stroke={isWinner ? '#ffe9b0' : '#4a4550'} strokeWidth="0.8" />
              <text x="110" y={y + 5} textAnchor="middle" fill={isWinner ? '#ffe9b0' : '#a9a2a0'} className="cf-stone-name-text">
                {winnerName[id]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
