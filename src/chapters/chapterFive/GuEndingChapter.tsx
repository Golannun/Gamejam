import { useState } from 'react';
import DialogueAdvanceLayer from '../../components/DialogueAdvanceLayer';
import EndSeal from '../../components/EndSeal';
import EndingImageSequence from './EndingImageSequence';
import '../chapterFour/chapterFour.css';
import './chapterFive.css';

type GhostId = 'lin' | 'jin' | 'gu';
type Speaker = 'mengpo' | 'narrator' | GhostId;
type Stage = 'bridgeDialogue' | 'guImage' | 'servingDialogue' | 'linImage'
  | 'jinResistDialogue' | 'jinImage' | 'afterlifeDialogue' | 'ending';
type Line = { speaker: Speaker; text: string };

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

const bridgeDialogueLines: Line[] = [
  { speaker: 'mengpo', text: '我选择顾沉作为保留记忆的人。' },
  { speaker: 'gu', text: '看来，您最终更相信我。' },
  { speaker: 'mengpo', text: '我作出这个决定，并不意味着你所做的一切都可以被抹去。' },
  { speaker: 'gu', text: '我明白。可至少我能得偿所愿。' },
  { speaker: 'lin', text: '你真的还要继续报仇吗？如果下一世还是被仇恨牵着走，又有什么意义呢？' },
  { speaker: 'gu', text: '有些事情，我无法当作从未发生过。' },
  { speaker: 'jin', text: '哼，怨鬼一个，白白浪费这样大好的机会。' },
  { speaker: 'gu', text: '那是我的事。' },
];

const servingDialogueLines: Line[] = [
  { speaker: 'narrator', text: '（小孟婆端起两碗孟婆汤，分别递给林秀和金万山。）' },
  { speaker: 'lin', text: '（看着汤碗，眼眶泛红）我真的……再也记不起女儿了吗？' },
  { speaker: 'mengpo', text: '饮下这碗汤，你便可以放下前尘，重新开始。' },
  { speaker: 'lin', text: '（轻轻抚摸手中的旧照片）我只希望……她以后能好好的。' },
  { speaker: 'narrator', text: '（林秀饮下孟婆汤，忘却女儿的模样与寻找她的经历。）' },
];

const jinResistDialogueLines: Line[] = [
  { speaker: 'jin', text: '（看着汤碗，双手微微颤抖）不……我不能喝！' },
  { speaker: 'jin', text: '（声音发颤）那场交易还没有结束！我要是忘了那些仪式，下一世就再也无法继续供奉它了！' },
  { speaker: 'mengpo', text: '你应该清楚，决定已然做出，你没有后悔的权利。' },
  { speaker: 'jin', text: '（情急之下眼神盯住汤碗，露出孤注一掷的神情）不，我已经害了那么多条性命，我决不能承担这份后果！' },
  { speaker: 'narrator', text: '（小孟婆躲过抢夺汤碗的手，施法强迫金万山喝下了孟婆汤。）' },
  { speaker: 'narrator', text: '（金万山饮下孟婆汤，手中的汤碗缓缓落下，眼神逐渐失去神采。）' },
];

const afterlifeDialogueLines: Line[] = [
  { speaker: 'narrator', text: '顾沉带着前世的记忆转世。他没有忘记朋友的面孔，也没有忘记自己死去的那一刻。' },
  { speaker: 'narrator', text: '当他重新回到熟悉的、曾属于自己的公司大楼下时，心中竟说不出是疲惫还是快意。' },
  { speaker: 'narrator', text: '第二日，某知名企业董事长遇意外身亡的新闻登上了经济版和法律版的头条，警方找尽了线索，却始终无法确定有逻辑的杀人动机。最终，顾沉因为过失杀人被判处有期徒刑。' },
  { speaker: 'narrator', text: '仇恨最终还是得到了终结，但罪恶或许并未随之消失。' },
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
          <strong>{speaker.name}</strong>
          {line.speaker === 'mengpo' && <small>{speaker.role}</small>}
        </div>
        <p className={`vn-text${textDensity}`}>{line.text}</p>
      </div>
    </div>
  </>;
}

export default function GuEndingChapter() {
  const [stage, setStage] = useState<Stage>('bridgeDialogue');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const currentLines = stage === 'bridgeDialogue'
    ? bridgeDialogueLines
    : stage === 'servingDialogue'
      ? servingDialogueLines
      : stage === 'jinResistDialogue'
        ? jinResistDialogueLines
        : afterlifeDialogueLines;

  const advanceDialogue = () => {
    if (dialogueIndex < currentLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    if (stage === 'bridgeDialogue') {
      setDialogueIndex(0);
      setStage('guImage');
    } else if (stage === 'servingDialogue') {
      setDialogueIndex(0);
      setStage('linImage');
    } else if (stage === 'jinResistDialogue') {
      setDialogueIndex(0);
      setStage('jinImage');
    } else if (stage === 'afterlifeDialogue') {
      setStage('ending');
    }
  };

  const showDialogue = stage === 'bridgeDialogue' || stage === 'servingDialogue'
    || stage === 'jinResistDialogue' || stage === 'afterlifeDialogue';

  return <section className={`cfour-chapter cfour-stage-${stage} cfour-gu-ending cfive-no-fade`} aria-label="第五章 · 顾沉结局">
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

    {showDialogue && <DialoguePanel
      line={currentLines[dialogueIndex]}
      onAdvance={advanceDialogue}
      openingFade={false}
    />}

    {stage === 'guImage' && <EndingImageSequence
      key="gu-ending-opening"
      src="./chapter-five/gu-opening.png"
      alt="顾沉得知自己被选中保留记忆，神情复杂"
      onComplete={() => {
        setDialogueIndex(0);
        setStage('servingDialogue');
      }}
    />}

    {stage === 'linImage' && <EndingImageSequence
      key="gu-ending-lin-grief"
      src="./chapter-five/jin-lin-grief.jpg"
      alt="林秀含泪看着女儿的旧照片和孟婆汤"
      onComplete={() => {
        setDialogueIndex(0);
        setStage('jinResistDialogue');
      }}
    />}

    {stage === 'jinImage' && <EndingImageSequence
      key="gu-ending-jin-resist"
      src="./chapter-five/jin-ending.png"
      alt="金万山伸手拒绝喝下孟婆汤"
      onComplete={() => {
        setDialogueIndex(0);
        setStage('afterlifeDialogue');
      }}
    />}

    {stage === 'ending' && <div className="cfour-ending-mask is-visible" aria-hidden="true"/>}

    {stage === 'ending' && <section className="cfour-ending chapter-end">
      <EndSeal/>
      <h2>第五章终了</h2>
    </section>}
  </section>;
}
