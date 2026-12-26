import { useUiText } from "../../language";
import { asset } from '../../assetUrls';
import { useEffect, useRef, useState } from 'react';
import DialogueAdvanceLayer from '../../components/DialogueAdvanceLayer';
import EndSeal from '../../components/EndSeal';
import TaskGuide from '../../components/TaskGuide';
import './chapterFour.css';

type GhostId = 'lin' | 'jin' | 'gu';
type Speaker = 'narrator' | 'mengpo' | GhostId;
type Stage = 'dialogue' | 'choice' | 'cg' | 'fadeOut' | 'ending' | 'endingOut';
type Line = { speaker: Speaker; text: string; inner?: boolean; closingFade?: boolean };

const cast: Record<Speaker, { name: string; role: string }> = {
  narrator: { name: '忘川', role: '奈何桥头' },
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
  { speaker: 'narrator', text: '忘川尽头，奈何桥静静伫立。' },
  { speaker: 'narrator', text: '亡魂渡过忘川，走到奈何桥尾，便将踏入轮回。前世种种，也将在此画上句点。' },
  { speaker: 'lin', text: '这里就是轮回的入口吗？' },
  { speaker: 'jin', text: '您把我们带到这里，应该已经有结果了吧？' },
  { speaker: 'gu', text: '既然已经查明了我们的过往，那就请您作出决定吧。' },
  { speaker: 'mengpo', text: '是的。经过我的了解，我已经知晓了你们各自的经历，也明白了你们想要保留记忆的原因。' },
  { speaker: 'mengpo', text: '究竟让谁保留记忆，我已经有了判断。' },
  { speaker: 'mengpo', text: '这个机会，应当给那个人——', inner: true, closingFade: true },
];

const choices: Array<{ id: GhostId; label: string }> = [
  { id: 'lin', label: '林秀' },
  { id: 'jin', label: '金万山' },
  { id: 'gu', label: '顾沉' },
];

function DialoguePanel({ line, onAdvance, openingFade = false, closingFade = false }: { line: Line; onAdvance: () => void; openingFade?: boolean; closingFade?: boolean }) {
  const t = useUiText();
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const speaker = cast[line.speaker];
  const isNarrator = line.speaker === 'narrator';
  const showRole = line.speaker === 'mengpo';
  const dialogueText = t(line.text);
  const textDensity = dialogueText.length > 180 ? ' very-long' : dialogueText.length > 100 ? ' long' : '';
  useEffect(() => () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
  }, []);
  const advance = () => {
    if (isClosing) return;
    if (!closingFade) {
      onAdvance();
      return;
    }
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onAdvance();
    }, 900);
  };
  return <>
    <DialogueAdvanceLayer onAdvance={advance} locked={isClosing} hint={isClosing ? '' : '点击继续'}/>
    <div className={`vn-dialogue voice-${line.speaker}${isNarrator ? ' is-narrator' : ''}${line.inner ? ' cfour-inner-dialogue' : ''}${openingFade ? ' is-opening-line' : ''}${isClosing ? ' is-closing-fade' : ''}`}>
      {!isNarrator && <img className="vn-bust" src={asset(`./art-test/${line.speaker}-portrait.png`)} alt="" draggable={false}/>}
      <div className="vn-box">
        <div className="vn-nameplate">
          <span className="eyebrow">奈何桥头</span>
          <strong>{t(isNarrator ? '旁白' : speaker.name)}</strong>
          {showRole && <small>{t(speaker.role)}</small>}
        </div>
        <p className={`vn-text${textDensity}`}>{line.inner ? t('（内心）') + dialogueText : dialogueText}</p>
      </div>
    </div>
  </>;
}

export default function ChapterFour({ onContinue, sceneRevealComplete }: { onContinue: (winner: GhostId) => void; sceneRevealComplete: boolean; walkSpeed?: number }) {
  const t = useUiText();
  const [stage, setStage] = useState<Stage>('dialogue');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [winner, setWinner] = useState<GhostId | null>(null);

  useEffect(() => {
    if (stage !== 'cg') return;
    const timer = window.setTimeout(() => setStage('fadeOut'), 4000);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'ending') return;
    const timer = window.setTimeout(() => setStage('endingOut'), 3000);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const advanceDialogue = () => {
    if (dialogueIndex < dialogueLines.length - 1) {
      setDialogueIndex((index) => index + 1);
      return;
    }
    setStage('choice');
  };

  const chooseWinner = (id: GhostId) => {
    setWinner(id);
    setStage('cg');
  };

  const chosen = winner ? cast[winner] : null;

  return <section className={`cfour-chapter cfour-stage-${stage}`} aria-label="第四章 · 审判">
    <div className="cfour-scene" aria-label="第四章奈何桥场景">
      <img className="cfour-scene-art" src={asset('./chapter-four/bridge-scene.png')} alt="" draggable={false}/>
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

    <TaskGuide variant="chapter-one" ready={stage === 'choice'} eyebrow="第四章目标" title="裁定谁能保留前世记忆" description="听完奈何桥上的交谈，然后选出一位保留记忆的亡魂。" items={[
      { id: 'listen', label: '听完奈何桥上的交谈', complete: stage !== 'dialogue', detail: stage === 'dialogue' ? '待听完' : '已听完' },
      { id: 'verdict', label: '作出最终裁定', complete: winner !== null, detail: winner ? '已裁定' : '待裁定' },
    ]}/>

    {stage === 'dialogue' && sceneRevealComplete && <DialoguePanel line={dialogueLines[dialogueIndex]} onAdvance={advanceDialogue} openingFade={dialogueIndex === 0} closingFade={dialogueLines[dialogueIndex].closingFade}/>}

    {stage === 'choice' && <section className="interview-choice-panel cfour-choice-panel" aria-label="选择保留前世记忆的亡魂">
      <div className="interview-choice-duo">
        {choices.map((choice) => <button className={`cfour-choice-option is-${choice.id}`} key={choice.id} onClick={() => chooseWinner(choice.id)}>
          <b>{t(choice.label)}</b>
        </button>)}
      </div>
    </section>}

    {(stage === 'cg' || stage === 'fadeOut') && winner && chosen && <section className={`cfour-final-cg is-${winner}`} aria-label={`最终判定 CG：${chosen.name}保留前世记忆`}>
      <img className="cfour-cg-art" src={asset('./chapter-four/final-cg.png')} alt="" draggable={false}/>
      <div className="cfour-cg-shade" aria-hidden="true"/>
    </section>}

    {(stage === 'fadeOut' || stage === 'ending' || stage === 'endingOut') && <div
      className={`cfour-ending-mask${stage === 'ending' ? ' is-visible' : ''}`}
      aria-hidden="true"
      onAnimationEnd={stage === 'fadeOut'
        ? () => setStage('ending')
        : stage === 'endingOut' && winner
          ? () => onContinue(winner)
          : undefined}
    />}

    {(stage === 'ending' || stage === 'endingOut') && <section className="cfour-ending chapter-end">
      <EndSeal/>
      <h2>{t("第四章终了")}</h2>
    </section>}
  </section>;
}
