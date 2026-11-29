'use client';

import type { DialogueLine } from '../chapterFiveData';
import { cast } from '../chapterFiveData';
import { CharacterPortrait } from './CharacterSprite';

export default function DialogueBox({
  line,
  act,
  index,
  total,
  locked,
  onAdvance,
}: {
  line: DialogueLine;
  act: string;
  index: number;
  total: number;
  locked: boolean;
  onAdvance: () => void;
}) {
  const member = cast[line.speaker];
  const isNarrator = line.speaker === 'narrator';
  const portraitId = line.portrait ?? member.portrait;
  return (
    <div className={`cf-vn-dialogue cf-voice-${line.speaker}${isNarrator ? ' cf-vn-narrator' : ''}`} onClick={onAdvance} role="presentation">
      {portraitId && !isNarrator && (
        <div className={`cf-vn-bust cf-bust-${portraitId}`}>
          <CharacterPortrait actor={portraitId} expression={line.expression ?? 'neutral'} />
        </div>
      )}
      <div className="cf-vn-box">
        <div className="cf-vn-nameplate">
          <span className="eyebrow">{act}</span>
          <strong>{member.name}</strong>
          <small>{member.role}</small>
          <span className="dialogue-count">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
        <p className={`cf-vn-text${line.text.length > 42 ? ' long' : ''}${line.text.length > 66 ? ' very-long' : ''}`}>{line.text}</p>
        <div className="cf-vn-footer">
          <span>{locked ? '演出进行中……' : '点击对话框继续 · 空格 / 回车'}</span>
          <button className="cf-primary" onClick={onAdvance} disabled={locked}>
            {locked ? '演出中…' : '继续 →'}
          </button>
        </div>
      </div>
    </div>
  );
}
