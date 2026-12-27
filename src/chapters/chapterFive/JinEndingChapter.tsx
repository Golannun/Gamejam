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
type Stage = 'sceneLoading' | 'sceneReveal' | 'bridgeDialogue' | 'bridgeExitToVictory'
  | 'jinVictoryImage' | 'bridgeReturnToServing' | 'servingDialogue' | 'bridgeExitToLin'
  | 'linGriefImage' | 'bridgeReturnToGu' | 'guDialogue' | 'bridgeExitToGu'
  | 'guDrinkImage' | 'ritualSceneLoading' | 'ritualSceneReveal' | 'afterlifeDialogue'
  | 'ritualSceneFadeOut' | 'shadowImage' | 'shadowDialogue' | 'shadowImageFadeOut'
  | 'linAfterlifeLoading' | 'linAfterlifeReveal' | 'linAfterlifeDialogue' | 'linAfterlifeFadeOut'
  | 'guAfterlifeLoading' | 'guAfterlifeReveal' | 'guAfterlifeDialogue' | 'guAfterlifeFadeOut' | 'ending';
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
  { speaker: 'jin', text: '过去的事就不必再提了。我只要能记住该记住的东西就够了。' },
  { speaker: 'mengpo', text: '你可以带着记忆转世，但前世的因果，并不会因为换了一世就消失。' },
  { speaker: 'jin', text: '我知道了。' },
];

const servingDialogueLines: Line[] = [
  { speaker: 'lin', text: '我真的……再也记不起女儿了吗？' },
  { speaker: 'mengpo', text: '饮下这碗汤，你便可以放下前尘，重新开始。' },
  { speaker: 'lin', text: '我只希望……她以后能好好的。' },
];

const guDialogueLines: Line[] = [
  { speaker: 'gu', text: '没想到最后竟然是他赢了。' },
  { speaker: 'mengpo', text: '裁定已经作出。你也该放下过去了。' },
  { speaker: 'gu', text: '看来我们这些凡人的前尘恩怨，在神鬼面前，也就不过如此罢了。' },
];

const afterlifeDialogueLines: Line[] = [
  { speaker: 'narrator', text: '金万山带着前世的记忆转世。他很快找到了藏宝地点，也重新取回了那些祭祀器物和仪式记录。' },
];

const ritualDialogueLines: Line[] = [
  { speaker: 'jin', text: '只要继续，一切都会没事的……' },
  { speaker: 'narrator', text: '烛火摇曳，屋内的阴影逐渐将他的影子吞没。' },
  { speaker: 'narrator', text: '一世的逃脱，最终也不过是一时的逃脱。躲得过一世，只是因为没有足够的勇气思考下一世。' },
];

const linAfterlifeLines: Line[] = [
  { speaker: 'narrator', text: '林秀忘记了前世的女儿，也忘记了那段漫长的寻亲岁月。' },
  { speaker: 'narrator', text: '她或许仍旧逆来顺受，生活对她而言或许仍有许多不美满。' },
  { speaker: 'narrator', text: '但幸运的是，苦痛毕竟并非真正的不幸。' },
];

const guAfterlifeLines: Line[] = [
  { speaker: 'gu', text: '合作愉快，先生，您不会后悔选择投资了我的。' },
  { speaker: 'narrator', text: '他似乎忘记了背叛，也不再仇恨。但他的眼神依旧精明，他的行动依旧独断，前世的不幸——当真不会重演吗？' },
];

function DialoguePanel({
  line,
  onAdvance,
  openingFade,
  showLocation = true,
  className = '',
}: {
  line: Line;
  onAdvance: () => void;
  openingFade: boolean;
  showLocation?: boolean;
  className?: string;
}) {
  const t = useUiText();
  const speaker = cast[line.speaker];
  const dialogueText = t(line.text);
  const textDensity = dialogueText.length > 180 ? ' very-long' : dialogueText.length > 100 ? ' long' : '';
  return <>
    <DialogueAdvanceLayer onAdvance={onAdvance} hint="点击继续"/>
    <div className={`vn-dialogue voice-${line.speaker}${line.speaker === 'narrator' ? ' is-narrator' : ''}${openingFade ? ' is-opening-line' : ''}${className ? ` ${className}` : ''}`}>
      {line.speaker !== 'narrator' && <img className="vn-bust" src={asset(`./art-test/${line.speaker}-portrait.png`)} alt="" draggable={false}/>}
      <div className="vn-box">
        <div className="vn-nameplate">
          {showLocation && <span className="eyebrow">奈何桥头</span>}
          <strong>{t(line.label ?? speaker.name)}</strong>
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

export default function JinEndingChapter({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<Stage>('sceneLoading');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const currentLines = stage === 'bridgeDialogue'
    ? bridgeDialogueLines
    : stage === 'servingDialogue'
      ? servingDialogueLines
      : stage === 'guDialogue'
        ? guDialogueLines
      : stage === 'afterlifeDialogue'
          ? afterlifeDialogueLines
          : stage === 'shadowDialogue'
            ? ritualDialogueLines
            : stage === 'linAfterlifeDialogue'
              ? linAfterlifeLines
              : stage === 'guAfterlifeDialogue'
                ? guAfterlifeLines
            : [];

  const advanceDialogue = () => {
    if (dialogueIndex < currentLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    if (stage === 'bridgeDialogue') setStage('bridgeExitToVictory');
    else if (stage === 'servingDialogue') setStage('bridgeExitToLin');
    else if (stage === 'guDialogue') setStage('bridgeExitToGu');
    else if (stage === 'afterlifeDialogue') setStage('ritualSceneFadeOut');
    else if (stage === 'shadowDialogue') setStage('shadowImageFadeOut');
    else if (stage === 'linAfterlifeDialogue') setStage('linAfterlifeFadeOut');
    else if (stage === 'guAfterlifeDialogue') setStage('guAfterlifeFadeOut');
  };

  const showDialogue = stage === 'bridgeDialogue' || stage === 'servingDialogue'
    || stage === 'guDialogue' || stage === 'afterlifeDialogue'
    || stage === 'shadowDialogue' || stage === 'linAfterlifeDialogue' || stage === 'guAfterlifeDialogue';
  const showRitualScene = stage === 'ritualSceneLoading' || stage === 'ritualSceneReveal'
    || stage === 'afterlifeDialogue' || stage === 'ritualSceneFadeOut';
  const showLastImage = stage === 'shadowImage' || stage === 'shadowDialogue';

  return <section className={`cfour-chapter cfour-stage-${stage} cfour-jin-ending`} aria-label="第五章 · 金万山结局">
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
      openingFade={stage === 'shadowDialogue' || dialogueIndex === 0}
      showLocation={stage !== 'afterlifeDialogue' && stage !== 'shadowDialogue' && stage !== 'linAfterlifeDialogue' && stage !== 'guAfterlifeDialogue'}
      className={stage === 'shadowDialogue' ? 'cfive-final-cg-dialogue' : ''}
    />}

    {stage === 'sceneLoading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'sceneReveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('bridgeDialogue')}
    />}

    {stage === 'bridgeExitToVictory' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('jinVictoryImage')}
    />}

    {stage === 'jinVictoryImage' && <EndingImageSequence
      key="jin-victory"
      src={asset('./chapter-five/jin-victory.png')}
      alt="金万山得意地想象着取回财富"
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
      onAnimationEnd={() => setStage('linGriefImage')}
    />}

    {stage === 'linGriefImage' && <EndingImageSequence
      key="jin-lin-grief"
      src={asset('./chapter-five/jin-lin-grief.jpg')}
      alt="林秀含泪看着女儿的旧照片和孟婆汤"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('bridgeReturnToGu');
      }}
    />}

    {stage === 'bridgeReturnToGu' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('guDialogue')}
    />}

    {stage === 'bridgeExitToGu' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('guDrinkImage')}
    />}

    {stage === 'guDrinkImage' && <EndingImageSequence
      key="jin-gu-drink"
      src={asset('./chapter-five/jin-gu-drink.png')}
      alt="顾沉端着孟婆汤，神情复杂"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('ritualSceneLoading');
      }}
    />}

    {showRitualScene && <SceneStill
      src={asset('./chapter-five/jin-ritual-items.png')}
      onLoad={stage === 'ritualSceneLoading'
        ? () => setStage('ritualSceneReveal')
        : undefined}
    />}

    {stage === 'ritualSceneLoading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'ritualSceneReveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('afterlifeDialogue')}
    />}

    {stage === 'ritualSceneFadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('shadowImage')}
    />}

    {showLastImage && <EndingImageSequence
      key="jin-shadow"
      src={asset('./chapter-five/jin-shadow.png')}
      alt="屋内阴影逐渐吞没金万山"
      fadeIn
      holdDuration={0}
      onComplete={() => {
        setDialogueIndex(0);
        setStage('shadowDialogue');
      }}
    />}

    {stage === 'shadowImageFadeOut' && <EndingImageSequence
      key="jin-shadow-final-out"
      src={asset('./chapter-five/jin-shadow.png')}
      alt=""
      startFadingOut
      onComplete={() => setStage('linAfterlifeLoading')}
    />}

    {(stage === 'linAfterlifeLoading' || stage === 'linAfterlifeReveal' || stage === 'linAfterlifeDialogue' || stage === 'linAfterlifeFadeOut') && <SceneStill
      src={asset('./chapter-five/lin-epilogue-1.png')}
      onLoad={stage === 'linAfterlifeLoading' ? () => setStage('linAfterlifeReveal') : undefined}
    />}
    {stage === 'linAfterlifeLoading' && <div className="scene-mask" aria-hidden="true"/>}
    {stage === 'linAfterlifeReveal' && <div className="scene-mask scene-mask-in" aria-hidden="true" onAnimationEnd={() => setStage('linAfterlifeDialogue')}/>}
    {stage === 'linAfterlifeDialogue' && <DialoguePanel line={currentLines[dialogueIndex]} onAdvance={advanceDialogue} openingFade={dialogueIndex === 0} showLocation={false}/>} 
    {stage === 'linAfterlifeFadeOut' && <div className="scene-mask scene-mask-out" aria-hidden="true" onAnimationEnd={() => setStage('guAfterlifeLoading')}/>} 

    {(stage === 'guAfterlifeLoading' || stage === 'guAfterlifeReveal' || stage === 'guAfterlifeDialogue' || stage === 'guAfterlifeFadeOut') && <SceneStill
      src={asset('./chapter-five/gu-afterlife-office.png')}
      onLoad={stage === 'guAfterlifeLoading' ? () => setStage('guAfterlifeReveal') : undefined}
    />}
    {stage === 'guAfterlifeLoading' && <div className="scene-mask" aria-hidden="true"/>}
    {stage === 'guAfterlifeReveal' && <div className="scene-mask scene-mask-in" aria-hidden="true" onAnimationEnd={() => setStage('guAfterlifeDialogue')}/>}
    {stage === 'guAfterlifeDialogue' && <DialoguePanel line={currentLines[dialogueIndex]} onAdvance={advanceDialogue} openingFade={dialogueIndex === 0} showLocation={false}/>} 
    {stage === 'guAfterlifeFadeOut' && <div className="scene-mask scene-mask-out" aria-hidden="true" onAnimationEnd={() => setStage('ending')}/>} 

    {stage === 'ending' && <ChapterFiveEnding onComplete={onComplete}/>}
  </section>;
}
