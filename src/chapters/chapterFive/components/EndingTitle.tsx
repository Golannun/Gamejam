'use client';

import type { EndingDefinition } from '../chapterFiveData';
import { winnerName, winnerVice } from '../chapterFiveData';
import EndSeal from '../../../components/EndSeal';

export default function EndingTitle({
  variant,
  ending,
  onContinue,
  onReplay,
  onExit,
}: {
  variant: 'branch' | 'final';
  ending: EndingDefinition;
  onContinue?: () => void;
  onReplay?: () => void;
  onExit?: () => void;
}) {
  if (variant === 'final') {
    return (
      <section className="cf-final-screen">
        <EndSeal/>
        <p className="cf-final-eyebrow">最终裁定 · {winnerName[ending.winner]}得以带着记忆转世</p>
        <h2 className="cf-final-title">忘川争渡</h2>
        <div className="end-rule" />
        <p className="cf-final-vice">{winnerVice[ending.winner]} —— {ending.title}</p>
        <p className="cf-final-thanks">终 / 感谢游玩</p>
        <div className="cf-final-actions">
          <button className="cf-primary" onClick={onReplay}>重看本结局</button>
          <button className="cf-secondary-button" onClick={onExit}>返回裁定入口</button>
        </div>
        <p className="cf-final-note">一桥争渡，三魂难舍。另两位亡魂的命运，也在他们的执念里各自流转。</p>
      </section>
    );
  }
  return (
    <section className="cf-branch-card" onClick={onContinue} role="presentation">
      <p className="eyebrow">{ending.index} · {winnerName[ending.winner]}获得保留记忆资格</p>
      <h2>{ending.title}</h2>
      <div className="end-rule" />
      <p className="cf-branch-summary">{ending.summary}</p>
      <span className="cf-branch-hint">点击任意处，继续观看</span>
    </section>
  );
}
