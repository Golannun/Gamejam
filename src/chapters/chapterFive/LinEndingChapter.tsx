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
type Stage = 'sceneLoading' | 'sceneReveal' | 'dialogue' | 'linSceneFadeOut'
  | 'linImage' | 'bridgeResumeReveal' | 'postLinDialogue' | 'jinSceneFadeOut'
  | 'jinImage' | 'guSceneReveal' | 'guDialogue' | 'guSceneFadeOut' | 'guImage'
  | 'epilogueBackdropLoading' | 'epilogueBackdropReveal' | 'epilogueDialogue'
  | 'epilogueBackdropFadeOut' | 'epilogueImage1' | 'epilogueImage2'
  | 'epilogueImage3' | 'epilogueFinalDialogue' | 'epilogueFinalFadeOut' | 'ending';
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

const dialogueLines: Line[] = [
  { speaker: 'mengpo', text: '我选择林秀作为保留记忆的人。' },
  { speaker: 'lin', text: '是我吗？我真的还能记得她？' },
  { speaker: 'mengpo', text: '是。你可以带着前世的记忆转世。' },
  { speaker: 'lin', text: '（紧紧攥着女儿的旧照片，眼角泛起泪花）妈妈来了，女儿，没事了，妈妈来了。' },
];

const postLinDialogueLines: Line[] = [
  { speaker: 'mengpo', text: '（小孟婆端起两碗孟婆汤，分别递给金万山和顾沉。）' },
  { speaker: 'jin', text: '（看着汤碗，双手微微颤抖）不……我不能喝！' },
  { speaker: 'jin', text: '（声音发颤）那场交易还没有结束！我要是忘了那些仪式，下一世就再也无法继续供奉它了！' },
  { speaker: 'mengpo', text: '你应该清楚，决定已然做出，你没有后悔的权利。' },
  { speaker: 'jin', text: '（情急之下眼神盯住汤碗，露出孤注一掷的神情）不，我已经害了那么多条性命，我决不能承担这份后果！' },
  { speaker: 'mengpo', text: '（小孟婆躲过抢夺汤碗的手，施法强迫金万山喝下了孟婆汤）' },
  { speaker: 'jin', text: '（金万山饮下孟婆汤，手中的汤碗缓缓落下，眼神逐渐失去神采。）' },
];

const guDialogueLines: Line[] = [
  { speaker: 'gu', text: '没想到最后竟然是她赢了。' },
  { speaker: 'mengpo', text: '裁定已经作出。你也该放下过去了。' },
  { speaker: 'gu', text: '（苦笑）看来我们这些凡人的前尘恩怨，在神鬼面前，也就不过如此罢了。' },
  { speaker: 'gu', text: '（顾沉饮下孟婆汤，面上复杂的情绪逐渐褪去了。）' },
];

const epilogueLines: Line[] = [
  { speaker: 'narrator', text: '林秀带着前世的记忆转世。她终于不再被沉重的过往束缚，也幸而不曾忘记自己所爱之人。' },
  { speaker: 'narrator', text: '这一世，她只能从头开始寻找，但她最不缺少的便是忍耐的能力。' },
];

const finalCgDialogueLines: Line[] = [
  { speaker: 'lin', text: '（林秀拿起照片，仔细端详，手指微微颤抖。）' },
  { speaker: 'lin', text: '（声音哽咽）是她……我的女儿。' },
  { speaker: 'narrator', text: '几十年过去，照片上的女儿早已从当年那个稚嫩的孩子，变成了一位满头白发的老人。' },
  { speaker: 'narrator', text: '她看起来比想象中过得更好，不知为何，林秀此刻竟是如此满怀感恩。或许林秀最想要的，就是她能幸福。' },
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
          <strong>{t(speaker.name)}</strong>
          {line.speaker === 'mengpo' && <small>{t(speaker.role)}</small>}
        </div>
        <p className={`vn-text${textDensity}`}>{dialogueText}</p>
      </div>
    </div>
  </>;
}

function EpilogueBackdrop({ onLoad }: { onLoad?: () => void }) {
  return <div className="cfive-epilogue-scene" aria-hidden="true">
    <img
      className="cfive-epilogue-art"
      src={asset('./chapter-five/lin-epilogue-backdrop.png')}
      alt=""
      draggable={false}
      onLoad={onLoad}
    />
  </div>;
}

export default function LinEndingChapter({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<Stage>('sceneLoading');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const currentLines = stage === 'dialogue'
    ? dialogueLines
    : stage === 'postLinDialogue'
      ? postLinDialogueLines
      : stage === 'guDialogue'
        ? guDialogueLines
        : stage === 'epilogueDialogue'
          ? epilogueLines
          : stage === 'epilogueFinalDialogue'
            ? finalCgDialogueLines
          : [];

  const advanceDialogue = () => {
    if (dialogueIndex < currentLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    if (stage === 'dialogue') setStage('linSceneFadeOut');
    else if (stage === 'postLinDialogue') setStage('jinSceneFadeOut');
    else if (stage === 'guDialogue') setStage('guSceneFadeOut');
    else if (stage === 'epilogueDialogue') setStage('epilogueBackdropFadeOut');
    else if (stage === 'epilogueFinalDialogue') setStage('epilogueFinalFadeOut');
  };

  const showEpilogueBackdrop = stage === 'epilogueBackdropLoading' || stage === 'epilogueBackdropReveal'
    || stage === 'epilogueDialogue' || stage === 'epilogueBackdropFadeOut';
  const showFinalImage = stage === 'epilogueImage3' || stage === 'epilogueFinalDialogue';

  return <section className={`cfour-chapter cfour-stage-${stage} cfour-lin-ending`} aria-label="第五章 · 林秀结局">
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

    {(stage === 'dialogue' || stage === 'postLinDialogue' || stage === 'guDialogue') && <DialoguePanel
      line={currentLines[dialogueIndex]}
      onAdvance={advanceDialogue}
      openingFade={dialogueIndex === 0}
    />}

    {stage === 'sceneLoading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'sceneReveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('dialogue')}
    />}

    {stage === 'linSceneFadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('linImage')}
    />}

    {stage === 'linImage' && <EndingImageSequence
      key="lin-ending-reaction"
      src={asset('./chapter-five/lin-ending.png')}
      alt="林秀紧紧攥着女儿的旧照片，眼含泪花"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('bridgeResumeReveal');
      }}
    />}

    {stage === 'bridgeResumeReveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('postLinDialogue')}
    />}

    {stage === 'jinSceneFadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('jinImage')}
    />}

    {stage === 'jinImage' && <EndingImageSequence
      key="lin-ending-jin-drink"
      src={asset('./chapter-five/jin-ending.png')}
      alt="金万山拒绝喝下孟婆汤"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('guSceneReveal');
      }}
    />}

    {stage === 'guSceneReveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('guDialogue')}
    />}

    {stage === 'guSceneFadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('guImage')}
    />}

    {stage === 'guImage' && <EndingImageSequence
      key="lin-ending-gu-drink"
      src={asset('./chapter-five/gu-ending.png')}
      alt="顾沉端着孟婆汤，神情复杂"
      fadeIn
      fadeOut
      onComplete={() => {
        setDialogueIndex(0);
        setStage('epilogueBackdropLoading');
      }}
    />}

    {showEpilogueBackdrop && <EpilogueBackdrop
      onLoad={stage === 'epilogueBackdropLoading'
        ? () => setStage('epilogueBackdropReveal')
        : undefined}
    />}

    {stage === 'epilogueBackdropLoading' && <div className="scene-mask" aria-hidden="true"/>}

    {stage === 'epilogueBackdropReveal' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setStage('epilogueDialogue')}
    />}

    {stage === 'epilogueDialogue' && <DialoguePanel
      line={currentLines[dialogueIndex]}
      onAdvance={advanceDialogue}
      openingFade={dialogueIndex === 0}
      showLocation={false}
    />}

    {stage === 'epilogueBackdropFadeOut' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => setStage('epilogueImage1')}
    />}

    {stage === 'epilogueImage1' && <EndingImageSequence
      key="lin-epilogue-1"
      src={asset('./chapter-five/lin-epilogue-1.png')}
      alt="转世后的林秀在桌前查看寻人资料"
      fadeIn
      fadeOut
      onComplete={() => setStage('epilogueImage2')}
    />}

    {stage === 'epilogueImage2' && <EndingImageSequence
      key="lin-epilogue-2"
      src={asset('./chapter-five/lin-epilogue-2.png')}
      alt="报纸上刊登着林秀老去的寻亲照片"
      fadeIn
      fadeOut
      onComplete={() => setStage('epilogueImage3')}
    />}

    {showFinalImage && <EndingImageSequence
      key="lin-epilogue-3"
      src={asset('./chapter-five/lin-epilogue-3.png')}
      alt="一双手捧着林秀老去的寻亲照片"
      fadeIn
      holdDuration={2000}
      onComplete={() => {
        setDialogueIndex(0);
        setStage('epilogueFinalDialogue');
      }}
    />}

    {stage === 'epilogueFinalDialogue' && <DialoguePanel
      line={currentLines[dialogueIndex]}
      onAdvance={advanceDialogue}
      openingFade={dialogueIndex === 0}
      showLocation={false}
      className="cfive-final-cg-dialogue"
    />}

    {stage === 'epilogueFinalFadeOut' && <EndingImageSequence
      key="lin-epilogue-final-out"
      src={asset('./chapter-five/lin-epilogue-3.png')}
      alt=""
      startFadingOut
      onComplete={() => setStage('ending')}
    />}

    {stage === 'ending' && <ChapterFiveEnding onComplete={onComplete}/>}
  </section>;
}
