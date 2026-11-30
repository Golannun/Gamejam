import { useState } from 'react';
import DialogueAdvanceLayer from '../../components/DialogueAdvanceLayer';
import EndSeal from '../../components/EndSeal';
import EndingImageSequence from './EndingImageSequence';
import '../chapterFour/chapterFour.css';
import './chapterFive.css';

type GhostId = 'lin' | 'jin' | 'gu';
type Speaker = 'mengpo' | GhostId;
type Stage = 'reveal' | 'dialogue' | 'imageSequence' | 'ending';
type Line = { speaker: Speaker; text: string };

const cast: Record<Speaker, { name: string; role: string }> = {
  mengpo: { name: '小孟婆', role: '新任引渡人' },
  lin: { name: '林秀', role: '寻女的母亲' },
  jin: { name: '金万山', role: '藏财的商人' },
  gu: { name: '顾沉', role: '死于背叛的人' },
};

const ghosts: Array<{ id: GhostId; left: string }> = [
  { id: 'gu', left: '24%' },
  { id: 'jin', left: '34%' },
  { id: 'lin', left: '44%' },
];

const dialogueLines: Line[] = [
  { speaker: 'mengpo', text: '我选择林秀作为保留记忆的人。' },
  { speaker: 'lin', text: '是我吗？我真的还能记得她？' },
  { speaker: 'mengpo', text: '是。你可以带着前世的记忆转世。' },
  { speaker: 'lin', text: '（紧紧攥着女儿的旧照片，眼角泛起泪花）妈妈来了，女儿，没事了，妈妈来了。' },
];

function DialoguePanel({ line, onAdvance, openingFade }: { line: Line; onAdvance: () => void; openingFade: boolean }) {
  const speaker = cast[line.speaker];
  const textDensity = line.text.length > 180 ? ' very-long' : line.text.length > 100 ? ' long' : '';
  return <>
    <DialogueAdvanceLayer onAdvance={onAdvance} hint="点击继续"/>
    <div className={`vn-dialogue voice-${line.speaker}${openingFade ? ' is-opening-line' : ''}`}>
      <img className="vn-bust" src={`./art-test/${line.speaker}-portrait.png`} alt="" draggable={false}/>
      <div className="vn-box">
        <div className="vn-nameplate">
          <span className="eyebrow">奈何桥头</span>
          <strong>{speaker.name}</strong>
          {line.speaker === 'mengpo' && <small>{speaker.role}</small>}
        </div>
        <p className={`vn-text${textDensity}`}>{line.text}</p>
      </div>
    </div>
  </>;
}

export default function LinEndingChapter() {
  const [stage, setStage] = useState<Stage>('reveal');
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const advanceDialogue = () => {
    if (dialogueIndex < dialogueLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    setStage('imageSequence');
  };

  return <section className={`cfour-chapter cfour-stage-${stage} cfour-lin-ending`} aria-label="第五章 · 林秀结局">
    <div className="cfour-scene" aria-label="第四章奈何桥场景">
      <img className="cfour-scene-art" src="./chapter-four/bridge-scene.png" alt="" draggable={false}/>
      <div className="cfour-scene-shade" aria-hidden="true"/>
      <div className="cfour-parade" aria-label="小孟婆与三位亡魂">
        {ghosts.map((ghost) => <div
          className={`world-ghost ghost-${ghost.id} cfour-bridge-ghost`}
          style={{ left: ghost.left }}
          key={ghost.id}
        >
          <img className="ghost-sprite" src={`./art-test/${ghost.id}-standing.png`} alt="" draggable={false}/>
        </div>)}
        <div className="world-player cfour-bridge-player" aria-label="站在桥头前的小孟婆">
          <i className="player-sprite"/>
        </div>
      </div>
    </div>

    {stage === 'reveal' && <div className="cfour-scene-reveal" aria-hidden="true" onAnimationEnd={() => setStage('dialogue')}/>}

    {stage === 'dialogue' && <DialoguePanel
      line={dialogueLines[dialogueIndex]}
      onAdvance={advanceDialogue}
      openingFade={dialogueIndex === 0}
    />}

    {stage === 'imageSequence' && <EndingImageSequence
      src="./chapter-five/lin-ending.png"
      alt="林秀紧紧攥着女儿的旧照片，眼含泪花"
      revealScene
      onComplete={() => setStage('ending')}
    />}

    {stage === 'ending' && <div className="cfour-ending-mask is-visible" aria-hidden="true"/>}

    {stage === 'ending' && <section className="cfour-ending chapter-end">
      <EndSeal/>
      <h2>第五章终了</h2>
    </section>}
  </section>;
}
