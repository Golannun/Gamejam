import { useState } from 'react';
import DialogueAdvanceLayer from '../../components/DialogueAdvanceLayer';
import EndSeal from '../../components/EndSeal';
import EndingImageSequence from './EndingImageSequence';
import '../chapterFour/chapterFour.css';
import './chapterFive.css';

type GhostId = 'lin' | 'jin' | 'gu';
type Speaker = 'mengpo' | 'narrator' | GhostId;
type Stage = 'bridgeDialogue' | 'jinVictoryImage' | 'servingDialogue' | 'linGriefImage'
  | 'guDialogue' | 'guDrinkImage' | 'afterlifeDialogue' | 'ritualItemsImage'
  | 'ritualDialogue' | 'shadowImage' | 'finalDialogue' | 'ruinedShopImage' | 'ending';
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

const bridgeDialogueLines: Line[] = [
  { speaker: 'mengpo', label: '孟婆', text: '我选择金万山作为保留记忆的人。' },
  { speaker: 'jin', text: '哈哈！果然还是我！只要我还记得藏宝的地方，就有机会重新开始！' },
  { speaker: 'gu', text: '为了财富连别人的性命都能牺牲，没想到最后还是让你得了这个机会。' },
  { speaker: 'jin', text: '（脸色微变）过去的事就不必再提了。我只要能记住该记住的东西就够了。' },
  { speaker: 'mengpo', text: '你可以带着记忆转世，但前世的因果，并不会因为换了一世就消失。' },
  { speaker: 'jin', text: '（停顿片刻）我知道了。' },
];

const servingDialogueLines: Line[] = [
  { speaker: 'narrator', text: '（小孟婆端起两碗孟婆汤，分别递给林秀和顾沉。）' },
  { speaker: 'lin', text: '（看着汤碗，眼眶泛红）我真的……再也记不起女儿了吗？' },
  { speaker: 'mengpo', text: '饮下这碗汤，你便可以放下前尘，重新开始。' },
  { speaker: 'lin', text: '（轻轻抚摸手中的旧照片）我只希望……她以后能好好的。' },
];

const guDialogueLines: Line[] = [
  { speaker: 'gu', text: '没想到最后竟然是他赢了。' },
  { speaker: 'mengpo', text: '裁定已经作出。你也该放下过去了。' },
  { speaker: 'gu', text: '（苦笑）看来我们这些凡人的前尘恩怨，在神鬼面前，也就不过如此罢了。' },
  { speaker: 'narrator', text: '（顾沉饮下孟婆汤，面上复杂的情绪逐渐褪去了。）' },
];

const afterlifeDialogueLines: Line[] = [
  { speaker: 'narrator', text: '金万山带着前世的记忆转世。他很快找到了藏宝地点，也重新取回了那些祭祀器物和仪式记录。' },
];

const ritualDialogueLines: Line[] = [
  { speaker: 'narrator', text: '（他翻开古书，熟练地摆放祭祀器物。）' },
  { speaker: 'jin', text: '（低声）只要继续，一切都会没事的……' },
  { speaker: 'narrator', text: '（烛火摇曳，屋内的阴影逐渐将他的影子吞没，连带他低声的呢喃一同逐渐模糊。）' },
];

const finalDialogueLines: Line[] = [
  { speaker: 'narrator', text: '一世的逃脱，最终也不过是一时的逃脱。躲得过一世，只是因为没有足够的勇气思考下一世。' },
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
  const [stage, setStage] = useState<Stage>('bridgeDialogue');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const currentLines = stage === 'bridgeDialogue'
    ? bridgeDialogueLines
    : stage === 'servingDialogue'
      ? servingDialogueLines
      : stage === 'guDialogue'
        ? guDialogueLines
        : stage === 'afterlifeDialogue'
          ? afterlifeDialogueLines
          : stage === 'ritualDialogue'
            ? ritualDialogueLines
            : stage === 'finalDialogue'
              ? finalDialogueLines
              : [];

  const advanceDialogue = () => {
    if (dialogueIndex < currentLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    if (stage === 'bridgeDialogue') setStage('jinVictoryImage');
    else if (stage === 'servingDialogue') setStage('linGriefImage');
    else if (stage === 'guDialogue') setStage('guDrinkImage');
    else if (stage === 'afterlifeDialogue') setStage('ritualItemsImage');
    else if (stage === 'ritualDialogue') setStage('shadowImage');
    else if (stage === 'finalDialogue') setStage('ruinedShopImage');
  };

  const showDialogue = stage === 'bridgeDialogue' || stage === 'servingDialogue'
    || stage === 'guDialogue' || stage === 'afterlifeDialogue'
    || stage === 'ritualDialogue' || stage === 'finalDialogue';

  return <section className={`cfour-chapter cfour-stage-${stage} cfour-jin-ending cfive-no-fade`} aria-label="第五章 · 金万山结局">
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

    {stage === 'jinVictoryImage' && <EndingImageSequence
      key="jin-victory"
      src="./chapter-five/jin-victory.png"
      alt="金万山得意地想象着取回财富"
      onComplete={() => { setDialogueIndex(0); setStage('servingDialogue'); }}
    />}

    {stage === 'linGriefImage' && <EndingImageSequence
      key="jin-lin-grief"
      src="./chapter-five/jin-lin-grief.jpg"
      alt="林秀含泪看着女儿的旧照片和孟婆汤"
      onComplete={() => { setDialogueIndex(0); setStage('guDialogue'); }}
    />}

    {stage === 'guDrinkImage' && <EndingImageSequence
      key="jin-gu-drink"
      src="./chapter-five/jin-gu-drink.png"
      alt="顾沉端着孟婆汤，神情复杂"
      onComplete={() => { setDialogueIndex(0); setStage('afterlifeDialogue'); }}
    />}

    {stage === 'ritualItemsImage' && <EndingImageSequence
      key="jin-ritual-items"
      src="./chapter-five/jin-ritual-items.png"
      alt="金万山取回古书和祭祀器物"
      onComplete={() => { setDialogueIndex(0); setStage('ritualDialogue'); }}
    />}

    {stage === 'shadowImage' && <EndingImageSequence
      key="jin-shadow"
      src="./chapter-five/jin-shadow.png"
      alt="屋内阴影逐渐吞没金万山"
      onComplete={() => { setDialogueIndex(0); setStage('finalDialogue'); }}
    />}

    {stage === 'ruinedShopImage' && <EndingImageSequence
      key="jin-ruined-shop"
      src="./chapter-five/jin-ruined-shop.png"
      alt="金万山站在雨中残破的店铺前"
      onComplete={() => setStage('ending')}
    />}

    {stage === 'ending' && <div className="cfour-ending-mask is-visible" aria-hidden="true"/>}

    {stage === 'ending' && <section className="cfour-ending chapter-end">
      <EndSeal/>
      <h2>第五章终了</h2>
    </section>}
  </section>;
}
