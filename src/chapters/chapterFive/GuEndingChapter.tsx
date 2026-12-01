import { useUiText } from '../../language';
import { asset } from '../../assetUrls';
import { useState } from 'react';
import DialogueAdvanceLayer from '../../components/DialogueAdvanceLayer';
import ChapterFiveEnding from './ChapterFiveEnding';
import EndingImageSequence from './EndingImageSequence';
import '../chapterFour/chapterFour.css';
import './chapterFive.css';

type GhostId = 'lin' | 'jin' | 'gu';
type Speaker = 'mengpo' | 'narrator' | GhostId;
type Stage = 'sceneLoading' | 'sceneReveal' | 'bridgeDialogue' | 'bridgeExitToGuOpening'
  | 'guImage' | 'bridgeReturnToServing' | 'servingDialogue' | 'bridgeExitToLin'
  | 'linImage' | 'bridgeReturnToJin' | 'jinResistDialogue' | 'bridgeExitToJin'
  | 'jinImage' | 'afterlifeImage1Loading' | 'afterlifeImage1Reveal'
  | 'afterlifeDialogue1' | 'afterlifeImage1FadeOut' | 'afterlifeImage2Loading'
  | 'afterlifeImage2Reveal' | 'afterlifeDialogue2' | 'afterlifeImage2FadeOut'
  | 'afterlifeImage3Loading' | 'afterlifeImage3Reveal' | 'afterlifeDialogue3'
  | 'afterlifeImage3FadeOut' | 'ending';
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
  { speaker: 'mengpo', text: '（小孟婆端起两碗孟婆汤，分别递给林秀和金万山。）' },
  { speaker: 'lin', text: '（看着汤碗，眼眶泛红）我真的……再也记不起女儿了吗？' },
  { speaker: 'mengpo', text: '饮下这碗汤，你便可以放下前尘，重新开始。' },
  { speaker: 'lin', text: '（轻轻抚摸手中的旧照片）我只希望……她以后能好好的。' },
  { speaker: 'lin', text: '（林秀饮下孟婆汤，忘却女儿的模样与寻找她的经历。）' },
];

const jinResistDialogueLines: Line[] = [
  { speaker: 'jin', text: '（看着汤碗，双手微微颤抖）不……我不能喝！' },
  { speaker: 'jin', text: '（声音发颤）那场交易还没有结束！我要是忘了那些仪式，下一世就再也无法继续供奉它了！' },
  { speaker: 'mengpo', text: '你应该清楚，决定已然做出，你没有后悔的权利。' },
  { speaker: 'jin', text: '（情急之下眼神盯住汤碗，露出孤注一掷的神情）不，我已经害了那么多条性命，我决不能承担这份后果！' },
  { speaker: 'mengpo', text: '（小孟婆躲过抢夺汤碗的手，施法强迫金万山喝下了孟婆汤。）' },
  { speaker: 'jin', text: '（金万山饮下孟婆汤，手中的汤碗缓缓落下，眼神逐渐失去神采。）' },
];

const afterlifeImage1Lines: Line[] = [
  { speaker: 'narrator', text: '顾沉带着前世的记忆转世。他没有忘记朋友的面孔，也没有忘记自己死去的那一刻。' },
  { speaker: 'narrator', text: '当他重新回到熟悉的、曾属于自己的公司大楼下时，心中竟说不出是疲惫还是快意。' },
];

const afterlifeImage2Lines: Line[] = [
  { speaker: 'narrator', text: '第二日，某知名企业董事长遇意外身亡的新闻登上了经济版和法律版的头条，警方找尽了线索，却始终无法确定有逻辑的杀人动机。最终，顾沉因为过失杀人被判处有期徒刑。' },
];

const afterlifeImage3Lines: Line[] = [
  { speaker: 'narrator', text: '仇恨最终还是得到了终结，但罪恶或许并未随之消失。' },
];

function DialoguePanel({
  line,
  onAdvance,
  openingFade,
  showLocation = true,
}: {
  line: Line;
  onAdvance: () => void;
  openingFade: boolean;
  showLocation?: boolean;
}) {
  const t = useUiText();
  const speaker = cast[line.speaker];
  const dialogueText = t(line.text);
  const textDensity = dialogueText.length > 180 ? ' very-long' : dialogueText.length > 100 ? ' long' : '';
  return <>
    <DialogueAdvanceLayer onAdvance={onAdvance} hint="点击继续"/>
    <div className={`vn-dialogue voice-${line.speaker}${line.speaker === 'narrator' ? ' is-narrator' : ''}${openingFade ? ' is-opening-line' : ''}`}>
      {line.speaker !== 'narrator' && <img className="vn-bust" src={asset(`./art-test/${line.speaker}-portrait.png`)} alt="" draggable={false}/>}
      <div className="vn-box">
        <div className="vn-nameplate">
          {showLocation && <span className="eyebrow">奈何桥头</span>}
          <strong>{t(speaker.name)}</strong>
          {line.speaker === 'mengpo' && <small>{t(speaker.role)}</small>}
        </div>
        <p className={`vn-text${textDensity}`}>{dialogueText}</p>
      </div>
    </div>
  </>;
}

function SceneStill({ src, onLoad }: { src: string; onLoad?: () => void }) {
  return <div className="cfive-scene-still" aria-hidden="true">
    <img
      className="cfive-scene-still-art"
      src={src}
      alt=""
      draggable={false}
      onLoad={onLoad}
    />
  </div>;
}

export default function GuEndingChapter({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<Stage>('sceneLoading');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const currentLines = stage === 'bridgeDialogue'
    ? bridgeDialogueLines
    : stage === 'servingDialogue'
      ? servingDialogueLines
      : stage === 'jinResistDialogue'
        ? jinResistDialogueLines
        : stage === 'afterlifeDialogue1'
          ? afterlifeImage1Lines
          : stage === 'afterlifeDialogue2'
            ? afterlifeImage2Lines
            : stage === 'afterlifeDialogue3'
              ? afterlifeImage3Lines
              : [];

  const advanceDialogue = () => {
    if (dialogueIndex < currentLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    if (stage === 'bridgeDialogue') {
      setDialogueIndex(0);
      setStage('bridgeExitToGuOpening');
    } else if (stage === 'servingDialogue') {
      setDialogueIndex(0);
      setStage('bridgeExitToLin');
    } else if (stage === 'jinResistDialogue') {
      setDialogueIndex(0);
      setStage('bridgeExitToJin');
    } else if (stage === 'afterlifeDialogue1') {
      setDialogueIndex(0);
      setStage('afterlifeImage1FadeOut');
    } else if (stage === 'afterlifeDialogue2') {
      setDialogueIndex(0);
      setStage('afterlifeImage2FadeOut');
    } else if (stage === 'afterlifeDialogue3') {
      setDialogueIndex(0);
      setStage('afterlifeImage3FadeOut');
    }
  };

  const showDialogue = stage === 'bridgeDialogue' || stage === 'servingDialogue'
    || stage === 'jinResistDialogue' || stage === 'afterlifeDialogue1'
    || stage === 'afterlifeDialogue2' || stage === 'afterlifeDialogue3';
  const showAfterlifeImage1 = stage === 'afterlifeImage1Loading' || stage === 'afterlifeImage1Reveal'
    || stage === 'afterlifeDialogue1' || stage === 'afterlifeImage1FadeOut';
  const showAfterlifeImage2 = stage === 'afterlifeImage2Loading' || stage === 'afterlifeImage2Reveal'
    || stage === 'afterlifeDialogue2' || stage === 'afterlifeImage2FadeOut';
  const showAfterlifeImage3 = stage === 'afterlifeImage3Loading' || stage === 'afterlifeImage3Reveal'
    || stage === 'afterlifeDialogue3' || stage === 'afterlifeImage3FadeOut';

  return <section className={`cfour-chapter cfour-stage-${stage} cfour-gu-ending`} aria-label="第五章 · 顾沉结局">
    <div className="cfour-scene" aria-label="第四章奈何桥场景">
      <img
        className="cfour-scene-art"
        src={asset('./chapter-four/bridge-scene.png')}
        alt=""
        draggable={false}
        onLoad={() => setStage((current) => current === 'sceneLoading' ? 'sceneReveal' : current)}
      />
      <div className="cfour-scene-shade" aria-hidden="true"/>
      <div className="cfour-parade" aria-label="小孟婆与三位亡魂">
        {ghosts.map((ghost) => <div
          className={`world-ghost ghost-${ghost.id} cfour-bridge-ghost`}
          style={{ left: ghost.left }}
          key={ghost.id}
        >
          <img className="ghost-sprite" src={asset(`./art-test/${ghost.id}-standing.png`)} alt="" draggable={false}/>
        </div>)}
        <div className="world-player cfour-bridge-player" aria-label="站在桥头前的小孟婆">
          <i className="player-sprite"/>
        </div>
      </div>
    </div>

    {showDialogue && <DialoguePanel
      line={currentLines[dialogueIndex]}
      onAdvance={advanceDialogue}
      openingFade={dialogueIndex === 0}
      showLocation={stage !== 'afterlifeDialogue1' && stage !== 'afterlifeDialogue2'
        && stage !== 'afterlifeDialogue3'}
    />}

    {stage === 'sceneLoading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'sceneReveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('bridgeDialogue')}
    />}

    {stage === 'bridgeExitToGuOpening' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('guImage')}
    />}

    {stage === 'guImage' && <EndingImageSequence
      key="gu-ending-opening"
      src={asset('./chapter-five/gu-opening.png')}
      alt="顾沉得知自己被选中保留记忆，神情复杂"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('bridgeReturnToServing');
      }}
    />}

    {stage === 'bridgeReturnToServing' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('servingDialogue')}
    />}

    {stage === 'bridgeExitToLin' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('linImage')}
    />}

    {stage === 'linImage' && <EndingImageSequence
      key="gu-ending-lin-grief"
      src={asset('./chapter-five/jin-lin-grief.jpg')}
      alt="林秀含泪看着女儿的旧照片和孟婆汤"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('bridgeReturnToJin');
      }}
    />}

    {stage === 'bridgeReturnToJin' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('jinResistDialogue')}
    />}

    {stage === 'bridgeExitToJin' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('jinImage')}
    />}

    {stage === 'jinImage' && <EndingImageSequence
      key="gu-ending-jin-resist"
      src={asset('./chapter-five/jin-ending.png')}
      alt="金万山伸手拒绝喝下孟婆汤"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('afterlifeImage1Loading');
      }}
    />}

    {showAfterlifeImage1 && <SceneStill
      src={asset('./chapter-five/gu-afterlife-office.png')}
      onLoad={stage === 'afterlifeImage1Loading'
        ? () => setStage('afterlifeImage1Reveal')
        : undefined}
    />}

    {stage === 'afterlifeImage1Loading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'afterlifeImage1Reveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('afterlifeDialogue1')}
    />}

    {stage === 'afterlifeImage1FadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('afterlifeImage2Loading')}
    />}

    {showAfterlifeImage2 && <SceneStill
      src={asset('./chapter-five/gu-afterlife-records.png')}
      onLoad={stage === 'afterlifeImage2Loading'
        ? () => setStage('afterlifeImage2Reveal')
        : undefined}
    />}

    {stage === 'afterlifeImage2Loading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'afterlifeImage2Reveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('afterlifeDialogue2')}
    />}

    {stage === 'afterlifeImage2FadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('afterlifeImage3Loading')}
    />}

    {showAfterlifeImage3 && <SceneStill
      src={asset('./chapter-five/gu-afterlife-closeup.png')}
      onLoad={stage === 'afterlifeImage3Loading'
        ? () => setStage('afterlifeImage3Reveal')
        : undefined}
    />}

    {stage === 'afterlifeImage3Loading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'afterlifeImage3Reveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('afterlifeDialogue3')}
    />}

    {stage === 'afterlifeImage3FadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('ending')}
    />}

    {stage === 'ending' && <ChapterFiveEnding onComplete={onComplete}/>}
  </section>;
}
