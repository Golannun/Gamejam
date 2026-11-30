'use client';

import { useState } from 'react';
import ChapterFive from './ChapterFive';
import SanshengStone from './components/SanshengStone';
import type { Winner } from './chapterFiveData';

const candidates: Array<{ id: Winner; index: string; name: string; vice: string; motive: string }> = [
  { id: 'lin', index: '01', name: '林秀', vice: '因爱而痴', motive: '寻找走失的女儿，只想记得她的模样' },
  { id: 'jin', index: '02', name: '金万山', vice: '因财而贪', motive: '与邪神交易，以他人性命换取财富' },
  { id: 'gu', index: '03', name: '顾沉', vice: '因仇而嗔', motive: '被信任之人杀害，一心只想复仇' },
];

export default function ChapterFiveEntry({ onExit, initialWinner = null, autoStart = false }: { onExit: () => void; initialWinner?: Winner | null; autoStart?: boolean }) {
  const [winner, setWinner] = useState<Winner | null>(initialWinner);
  const [playing, setPlaying] = useState(Boolean(autoStart && initialWinner));
  const [runCount, setRunCount] = useState(0);

  if (playing && winner) {
    return (
      <ChapterFive
        key={`${winner}-${runCount}`}
        winner={winner}
        onExit={() => setPlaying(false)}
      />
    );
  }

  const startChapter = () => {
    if (!winner) return;
    setRunCount((count) => count + 1);
    setPlaying(true);
  };

  return (
    <div className="cf-menu-screen">
      <div className="cf-menu-main">
        <section className="cf-menu-copy">
          <span className="eyebrow">忘川录 · 第五章</span>
          <h1>轮回</h1>
          <p className="cf-menu-subtitle">忘川争渡 · 第五章</p>
          <p className="cf-menu-description">选择一位保留记忆的亡魂，进入对应的轮回结局。</p>
          <div className="cf-verdict-panel">
            <span className="eyebrow">最终裁定 · 三选一</span>
            <div className="cf-verdict-options" role="radiogroup" aria-label="最终裁定">
              {candidates.map((candidate) => (
                <button
                  key={candidate.id}
                  type="button"
                  role="radio"
                  aria-checked={winner === candidate.id}
                  className={`cf-verdict-card${winner === candidate.id ? ' is-selected' : ''}`}
                  onClick={() => setWinner(candidate.id)}
                >
                  <small>{candidate.index} · 最终裁定候选</small>
                  <strong>{candidate.name}</strong>
                  <span>
                    {candidate.vice} —— {candidate.motive}
                  </span>
                  <b>保留记忆</b>
                </button>
              ))}
            </div>
            <div className="cf-menu-actions">
              <button className="cf-primary" onClick={startChapter} disabled={!winner}>
                进入第五章 →
              </button>
              <button className="cf-secondary-button" onClick={onExit}>返回标题</button>
            </div>
          </div>
        </section>
        <aside className="cf-menu-visual" aria-label="三生石预览">
          <div className="cf-menu-fog" aria-hidden="true" />
          <div className="cf-menu-stone-frame">
            <SanshengStone state={winner ? 'highlight' : 'appeared'} winner={winner ?? 'lin'} />
          </div>
          <span className="cf-menu-caption">三生石 · 前世种种，在此句点</span>
        </aside>
      </div>
    </div>
  );
}
