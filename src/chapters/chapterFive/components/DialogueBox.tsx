'use client';

import type { DialogueLine } from '../chapterFiveData';
import { cast } from '../chapterFiveData';
import { CharacterPortrait } from './CharacterSprite';
import DialogueAdvanceLayer from '../../../components/DialogueAdvanceLayer';

export default function DialogueBox({
  line,
  act,
  locked,
  onAdvance,
}: {
  line: DialogueLine;
  act: string;
  locked: boolean;
  onAdvance: () => void;
}) {
  const member = cast[line.speaker];
  const isNarrator = line.speaker === 'narrator';
  const portraitId = line.portrait ?? member.portrait;
  return (
    <>
      <DialogueAdvanceLayer onAdvance={onAdvance} locked={locked} hint={locked ? '演出进行中……' : '点击继续'}/>
      <div className={`cf-vn-dialogue cf-voice-${line.speaker}${isNarrator ? ' cf-vn-narrator' : ''}`}>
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
          </div>
          <p className={`cf-vn-text${line.text.length > 42 ? ' long' : ''}${line.text.length > 66 ? ' very-long' : ''}`}>{line.text}</p>
        </div>
      </div>
    </>
  );
}
