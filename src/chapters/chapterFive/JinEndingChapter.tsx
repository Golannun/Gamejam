import { useState } from 'react';
import DialogueAdvanceLayer from '../../components/DialogueAdvanceLayer';
import EndSeal from '../../components/EndSeal';
import EndingImageSequence from './EndingImageSequence';
import '../chapterFour/chapterFour.css';
import './chapterFive.css';

type GhostId = 'lin' | 'jin' | 'gu';
type Speaker = 'mengpo' | 'narrator' | GhostId;
type Stage = 'reveal' | 'dialogue' | 'imageSequence' | 'ending';
type Line = { speaker: Speaker; text: string; label?: string };

const cast: Record<Speaker, { name: string; role: string }> = {
  mengpo: { name: '小孟婆', role: '新任引渡人' },
  narrator: { name: '旁白', role: '' },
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
  { speaker: 'mengpo', label: '孟婆', text: '我选择金万山作为保留记忆的人。' },
  { speaker: 'jin', text: '哈哈！果然还是我！只要我还记得藏宝的地方，就有机会重新开始！' },
  { speaker: 'gu', text: '为了财富连别人的性命都能牺牲，没想到最后还是让你得了这个机会。' },
  { speaker: 'jin', text: '（脸色微变）过去的事就不必再提了。我只要能记住该记住的东西就够了。' },
  { speaker: 'mengpo', text: '你可以带着记忆转世，但前世的因果，并不会因为换了一世就消失。' },
  { speaker: 'jin', text: '（停顿片刻）我知道了。' },
  { speaker: 'narrator', text: '（小孟婆端起两碗孟婆汤，分别递给金万山和顾沉。）' },
  { speaker: 'jin', text: '（看着汤碗，双手微微颤抖）不……我不能喝！' },
  { speaker: 'jin', text: '（声音发颤）那场交易还没有结束！我要是忘了那些仪式，下一世就再也无法继续供奉它了！' },
  { speaker: 'mengpo', text: '你应该清楚，决定已然做出，你没有后悔的权利。' },
  { speaker: 'jin', text: '（情急之下眼神盯住汤碗，露出孤注一掷的神情）不，我已经害了那么多条性命，我决不能承担这份后果！' },
  { speaker: 'mengpo', text: '（小孟婆躲过抢夺汤碗的手，施法强迫金万山喝下了孟婆汤）' },
  { speaker: 'jin', text: '（金万山饮下孟婆汤，手中的汤碗缓缓落下，眼神逐渐失去神采。）' },
];

function DialoguePanel({ line, onAdvance, openingFade }: { line: Line; onAdvance: () => void; openingFade: boolean }) {
  const speaker = cast[line.speaker];
  const textDensity = line.text.length > 180 ? ' very-long' : line.text.length > 100 ? ' long' : '';
  return <>
    <DialogueAdvanceLayer onAdvance={onAdvance} hint="点击继续"/>
    <div className={`vn-dialogue voice-${line.speaker}${line.speaker === 'narrator' ? ' is-narrator' : ''}${openingFade ? ' is-opening-line' : ''}`}>
      {line.speaker !== 'narrator' && <img className="vn-bust" src={`./art-test/${line.speaker}-portrait.png`} alt="" draggable={false}/>}
      <div className="vn-box">
        <div className="vn-nameplate">
          <span className="eyebrow">奈何桥头</span>
          <strong>{line.label ?? speaker.name}</strong>
          {line.speaker === 'mengpo' && <small>{speaker.role}</small>}
        </div>
        <p className={`vn-text${textDensity}`}>{line.text}</p>
      </div>
    </div>
  </>;
}

export default function JinEndingChapter() {
  const [stage, setStage] = useState<Stage>('reveal');
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const advanceDialogue = () => {
    if (dialogueIndex < dialogueLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    setStage('imageSequence');
  };

  return <section className={`cfour-chapter cfour-stage-${stage} cfour-jin-ending`} aria-label="第五章 · 金万山结局">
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
      src="./chapter-five/jin-ending.png"
      alt="金万山拒绝喝下孟婆汤"
      revealScene={false}
      onComplete={() => setStage('ending')}
    />}

    {stage === 'ending' && <div className="cfour-ending-mask is-visible" aria-hidden="true"/>}

    {stage === 'ending' && <section className="cfour-ending chapter-end">
      <EndSeal/>
      <h2>第五章终了</h2>
    </section>}
  </section>;
}
