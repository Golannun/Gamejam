import { useUiText } from "./language";
import { asset } from './assetUrls';
import { useEffect, useRef, useState } from 'react';
import DialogueAdvanceLayer from './components/DialogueAdvanceLayer';
import TaskGuide from './components/TaskGuide';
import ClueBagButton from './components/ClueBagButton';
import {
  disposeNativeBridge,
  initializeNativeVibration,
  invokesNativeVibration,
  type NativeHapticStyle,
} from './nativeBridge';
import { setMengpoWalking, stopMengpoWalking } from './mengpoWalkAudio';
import './gu-memory.css';

type Speaker = 'mengpo' | 'gu' | 'friend' | 'narrator';
type Line = { speaker: Speaker; text: string; openingFade?: boolean; closingFade?: boolean };
type EvidenceId = 'corpse' | 'knife' | 'cup' | 'letter' | 'ledger' | 'contract' | 'exitAgreement' | 'secondKnife';
type Stage = 0 | 1 | 2;
type Mode = 'dialogue' | 'walk' | 'itemReveal' | 'choice' | 'collapsed' | 'transition' | 'knifeDrop';
type CaseChoiceId = 'A' | 'B' | 'C';
type Evidence = { id: EvidenceId; label: string; x: number; shape: string; lines: Line[] };
export type GuMemorySettings = {
  hapticEnabled: boolean;
  screenShakeEnabled: boolean;
  earlyInterval: number;
  earlyStrength: number;
};
type TremorKind = 'entry' | 'ambient' | 'clue' | 'urgent';

const MAP_WIDTH = 1900;
const FRIEND_X = 1050;
const KNIFE_DROP_MS = 720;
const EVIDENCE_KEY_INTERACT_DISTANCE = 56;
const EVIDENCE_HOVER_DISTANCE = 145;
const friendConfrontation: Line[] = [
  { speaker: 'friend', text: '你约我来，是想把账目的事说清楚吗？' },
  { speaker: 'gu', text: '……我本来以为，我们还有商量的余地。' },
  { speaker: 'mengpo', text: '顾沉一抬手，有什么东西从他的袖口滑了出来。' },
];
const tabletopPositions: Partial<Record<EvidenceId, number>> = { contract: 8, ledger: 51 };
const officeArt = [
  { asset: 'frosted-window', x: 220, bottom: 54, height: 30 },
  { asset: 'evidence-board', x: 860, bottom: 53, height: 32 },
  { asset: 'filing-cabinet', x: 650, bottom: 29, height: 36 },
  { asset: 'bookcase', x: 1550, bottom: 29, height: 54 },
  { asset: 'loose-floor-papers', x: 630, bottom: 29, height: 4 },
  { asset: 'torn-paper-foreground', x: 0, bottom: 80, height: 20 },
];
const timeLimits = [38, 52, 78] as const;
const stageNames = ['第一段 · 死亡现场', '第二段 · 账目疑云', '第三段 · 背叛与杀意'] as const;
const cast: Record<Speaker, { name: string; role: string; portrait?: string }> = {
  mengpo: { name: '小孟婆', role: '新任引渡人', portrait: 'mengpo' },
  gu: { name: '顾沉', role: '记忆中的合伙人', portrait: 'gu' },
  friend: { name: '朋友', role: '共同经营者', portrait: 'gu-friend' },
  narrator: { name: '旁白', role: '' },
};

const entryLines: Record<Stage, Line[]> = {
  0: [
    { speaker: 'mengpo', text: '这里的空间看起来很不稳定，顾沉似乎很抗拒回忆当下场景发生的事。', openingFade: true },
    { speaker: 'mengpo', text: '先快速检查一下凶案现场吧，或许可以找到一些蹊跷，借助这些破绽勘破当前的不稳定区域，了解更多信息。', closingFade: true },
  ],
  1: [
    { speaker: 'friend', text: '顾沉，最近账目上的几笔款项始终对不上。我已经查过几次，希望你能给我一个解释。' },
    { speaker: 'gu', text: '他怎么会查到这里……' },
    { speaker: 'mengpo', text: '记忆退回到冲突发生之前了。震动暂时轻了一些，但这封信、账本和契约里一定藏着原因。' },
  ],
  2: [
    { speaker: 'friend', text: '顾沉，账目的事情我们必须说清楚。你侵吞的钱，我会追回来。如果你不肯解释，我只能退出合作，把这些事公之于众。' },
    { speaker: 'gu', text: '你非要把事情做绝？' },
    { speaker: 'mengpo', text: '奇怪，这段记忆反而完整得多，几乎不再震动。也许顾沉愿意承认自己起了杀心，却不愿再往后看。' },
  ],
};

const postEvidenceLines: Line[] = [
  { speaker: 'mengpo', text: '如果按照顾沉自己的说法去解释这些线索，似乎也能说通，但有一点非常奇怪——', openingFade: true, closingFade: true },
];
const caseChoices: Array<{ id: CaseChoiceId; label: string }> = [
  { id: 'A', label: '尸体手上的切创' },
  { id: 'B', label: '被弃置在现场的凶器' },
  { id: 'C', label: '碎片四散的茶杯' },
];
const caseOutcomeLines: Record<CaseChoiceId, Line[]> = {
  A: [
    { speaker: 'mengpo', text: '根据尸体手上的创口，顾沉死前可能争抢过锐器。', openingFade: true },
    { speaker: 'mengpo', text: '但这并不奇怪，面对他人企图行凶刺伤自己，争夺锐器是很正常的反应。', closingFade: true },
    { speaker: 'narrator', text: '真相的光芒自小孟婆指尖溜走，顾沉的记忆猝然崩塌，一切陷入无边的黑暗。' },
  ],
  B: [
    { speaker: 'mengpo', text: '凶器被随意丢在现场，凶手似乎对于自己杀人这件事感到极度意外和惊慌。', openingFade: true },
    { speaker: 'mengpo', text: '但这也符合顾沉自己的说法，朋友与他之间没有明面上的矛盾，行凶之后有惊慌情绪也是正常的。这不是决定性的线索。', closingFade: true },
    { speaker: 'narrator', text: '真相的光芒自小孟婆指尖溜走，顾沉的记忆猝然崩塌，一切陷入无边的黑暗。' },
  ],
  C: [
    { speaker: 'mengpo', text: '茶杯的碎片呈溅射状分布，应该是有人用力将它掷向地面导致的。尸体下面有残留的茶水，说明茶杯在顾沉死亡前就已碎裂。', openingFade: true },
    { speaker: 'mengpo', text: '在凶案发生前，他们之间似乎已经爆发了冲突？这是否与顾沉的死因直接关联？', closingFade: true },
    { speaker: 'narrator', text: '顾沉的记忆仍在崩塌，似乎在阻止任何人窥探真相。但破绽撕出的口子中传来微弱的光亮，引领着小孟婆的步伐。' },
    { speaker: 'mengpo', text: '看来这就是突破口了，从缝隙中继续向前吧。' },
  ],
};

const evidence: Record<Stage, Evidence[]> = {
  0: [
    { id: 'corpse', label: '顾沉的尸体', x: 1450, shape: 'body', lines: [
      { speaker: 'mengpo', text: '尸体上有一个三寸左右宽的贯穿伤，应该是顾沉的死因。右手指腹和虎口存在切创，他可能曾与人争抢过什么。', openingFade: true, closingFade: true },
    ] },
    { id: 'knife', label: '带血的匕首', x: 1120, shape: 'knife', lines: [
      { speaker: 'mengpo', text: '匕首被随意丢在地上，上面没有擦拭过血液的痕迹。', openingFade: true, closingFade: true },
    ] },
    { id: 'cup', label: '破碎的茶杯', x: 790, shape: 'cup', lines: [
      { speaker: 'mengpo', text: '顾沉与朋友在死亡前可能发生过争执，两人关系或许早已出现裂痕。', openingFade: true, closingFade: true },
    ] },
  ],
  1: [
    { id: 'letter', label: '合作伙伴的求助信', x: 1450, shape: 'letter', lines: [
      { speaker: 'friend', text: '顾沉，最近账目上的几笔款项始终对不上。我已经查过几次，希望你能给我一个解释。' },
      { speaker: 'gu', text: '他怎么会查到这里……' },
      { speaker: 'mengpo', text: '朋友已经察觉共同账目有异，写信要求顾沉说明。' },
    ] },
    { id: 'ledger', label: '被涂改的账本', x: 1110, shape: 'ledger', lines: [
      { speaker: 'gu', text: '这些钱本来就是我该得的。若不是我，他哪来今天的家业？' },
      { speaker: 'narrator', text: '他把共同经营的款项改记到自己名下。另一边，朋友逐笔核对账目。' },
      { speaker: 'friend', text: '这些钱明明是从共同经营的账目里支出去的……顾沉，你究竟瞒了我多少？' },
      { speaker: 'mengpo', text: '他把侵吞解释成应得的报酬，仿佛只要这么说，账目就不再属于两个人。' },
    ] },
    { id: 'contract', label: '合作经营契约', x: 770, shape: 'contract', lines: [
      { speaker: 'narrator', text: '契约写着：双方共同出资、经营，按约定分配收益。' },
      { speaker: 'mengpo', text: '他们起初是平等的伙伴。顾沉后来逐渐掌握账目和经营决策，朋友则负责外部事务。' },
      { speaker: 'gu', text: '我只是比他多做了一点。那些家业，我拿得并不过分。' },
    ] },
  ],
  2: [
    { id: 'exitAgreement', label: '退出合作协议', x: 1390, shape: 'agreement', lines: [
      { speaker: 'friend', text: '这是退出合作的协议。被侵吞的款项，你必须交代清楚。否则我会把账目问题公开。' },
      { speaker: 'mengpo', text: '朋友已经决定离开，也准备揭露顾沉侵吞财产的事实。' },
      { speaker: 'gu', text: '他不能把所有东西都带走……' },
    ] },
    { id: 'secondKnife', label: '藏在袖中的匕首', x: 940, shape: 'knife', lines: [
      { speaker: 'narrator', text: '深夜，顾沉把匕首藏进袖口，等朋友到来。' },
      { speaker: 'friend', text: '是你先做了不该做的事。' },
      { speaker: 'gu', text: '你非要把事情做绝？' },
      { speaker: 'mengpo', text: '记忆停在他起了杀意的这一刻。顾沉没有让自己继续看下去——这里没有战斗，只有他确实先想杀人灭口的事实。' },
    ] },
  ],
};

export default function GuMemoryChapter({ onExit, onMemoryComplete, settings, sceneRevealComplete = true }: { onExit: () => void; onMemoryComplete: () => void; settings: GuMemorySettings; sceneRevealComplete?: boolean }) {
  const t = useUiText();
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const officeDeskRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const playerX = useRef(1610);
  const direction = useRef(0);
  const modeRef = useRef<Mode>('dialogue');
  const stageRef = useRef<Stage>(0);
  const collectedRef = useRef<EvidenceId[]>([]);
  const bagOpenRef = useRef(false);
  const nearbyRef = useRef<string | null>(null);
  const keyboardEvidenceRef = useRef<EvidenceId | null>(null);
  const hoverableEvidenceRef = useRef<EvidenceId | null>(null);
  const knifeRevealedRef = useRef(false);
  const timeLeftRef = useRef<number>(timeLimits[0]);
  const advanceRef = useRef<() => void>(() => {});
  const itemRevealAdvanceRef = useRef<() => void>(() => {});
  const interactRef = useRef<(id: string, source?: 'keyboard' | 'pointer') => void>(() => {});
  const completeRef = useRef<(() => void) | null>(null);
  const itemRevealCompleteRef = useRef<(() => void) | null>(null);
  const onExitRef = useRef(onExit);
  const settingsRef = useRef(settings);
  const hapticTimerRef = useRef<number | null>(null);
  const stageTimerRef = useRef<number | null>(null);
  const dialogueCloseTimerRef = useRef<number | null>(null);
  const itemRevealTimerRef = useRef<number | null>(null);
  const dialogueClosingRef = useRef(false);
  const tremorRef = useRef<(kind: TremorKind) => void>(() => {});
  const openingStartedRef = useRef(false);
  const [stage, setStage] = useState<Stage>(0);
  const [collected, setCollected] = useState<EvidenceId[]>([]);
  const [keyboardEvidence, setKeyboardEvidence] = useState<EvidenceId | null>(null);
  const [hoverableEvidence, setHoverableEvidence] = useState<EvidenceId | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('dialogue');
  const [dialogue, setDialogue] = useState<Line[]>([]);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [openingLineFade, setOpeningLineFade] = useState(false);
  const [dialogueClosing, setDialogueClosing] = useState(false);
  const [remaining, setRemaining] = useState<number>(timeLimits[0]);
  const [knifeRevealed, setKnifeRevealed] = useState(false);
  const [facing, setFacing] = useState<'left' | 'right'>('left');
  const [revealedEvidence, setRevealedEvidence] = useState<Evidence | null>(null);
  const [revealedLines, setRevealedLines] = useState<Line[]>([]);
  const [itemMemoryIndex, setItemMemoryIndex] = useState<number | null>(null);
  const [itemRevealExit, setItemRevealExit] = useState<'idle' | 'dialogueOut' | 'itemOut' | 'toBag'>('idle');

  stageRef.current = stage;
  modeRef.current = mode;
  collectedRef.current = collected;
  bagOpenRef.current = bagOpen;
  onExitRef.current = onExit;
  settingsRef.current = settings;

  const triggerTremor = (kind: TremorKind) => {
    const currentSettings = settingsRef.current;
    if (!currentSettings.hapticEnabled && !currentSettings.screenShakeEnabled) return;

    if (currentSettings.screenShakeEnabled) {
      const chapter = viewportRef.current?.closest<HTMLElement>('.gu-chapter');
      if (chapter) {
        const stageStrength = stageRef.current === 0 ? 1 : stageRef.current === 1 ? .72 : .46;
        const kindStrength = kind === 'entry' || kind === 'clue' ? 1.22 : kind === 'urgent' ? 1.35 : 1;
        const amplitude = Math.max(4, currentSettings.earlyStrength * stageStrength * kindStrength);
        chapter.style.setProperty('--gu-shake-x1', `${-amplitude}px`);
        chapter.style.setProperty('--gu-shake-y1', `${amplitude * .42}px`);
        chapter.style.setProperty('--gu-shake-x2', `${amplitude * .78}px`);
        chapter.style.setProperty('--gu-shake-y2', `${-amplitude * .3}px`);
        chapter.style.setProperty('--gu-shake-x3', `${-amplitude * .55}px`);
        chapter.style.setProperty('--gu-shake-y3', `${amplitude * .2}px`);
        chapter.style.setProperty('--gu-shake-x4', `${amplitude * .5}px`);
        chapter.style.setProperty('--gu-shake-y4', `${-amplitude * .2}px`);
        chapter.style.setProperty('--gu-shake-x5', `${-amplitude * .38}px`);
        chapter.style.setProperty('--gu-shake-x6', `${-amplitude * .24}px`);
        chapter.classList.remove('gu-shake');
        void chapter.offsetWidth;
        chapter.classList.add('gu-shake');
      }
    }

    if (currentSettings.hapticEnabled) {
      const style: NativeHapticStyle = stageRef.current === 0 || kind === 'urgent' || kind === 'clue'
        ? 'heavy'
        : stageRef.current === 1
          ? 'medium'
          : 'light';
      void invokesNativeVibration(style);
      if (style === 'heavy') {
        if (hapticTimerRef.current !== null) window.clearTimeout(hapticTimerRef.current);
        hapticTimerRef.current = window.setTimeout(() => {
          hapticTimerRef.current = null;
          void invokesNativeVibration('medium');
        }, 145);
      }
    }
  };
  tremorRef.current = triggerTremor;

  const setModeRef = (value: Mode) => { modeRef.current = value; setMode(value); };
  const startDialogue = (lines: Line[], onComplete: () => void) => {
    direction.current = 0;
    nearbyRef.current = null;
    keyboardEvidenceRef.current = null;
    hoverableEvidenceRef.current = null;
    setKeyboardEvidence(null);
    setHoverableEvidence(null);
    setDialogue(lines);
    setDialogueIndex(0);
    completeRef.current = onComplete;
    setModeRef('dialogue');
  };
  const openItemReveal = (item: Evidence, lines: Line[], onComplete: () => void) => {
    direction.current = 0;
    nearbyRef.current = null;
    keyboardEvidenceRef.current = null;
    hoverableEvidenceRef.current = null;
    setKeyboardEvidence(null);
    setHoverableEvidence(null);
    setRevealedEvidence(item);
    setRevealedLines(lines);
    itemRevealCompleteRef.current = onComplete;
    setModeRef('itemReveal');
  };
  const finishItemReveal = () => {
    if (modeRef.current !== 'itemReveal') return;
    const onComplete = itemRevealCompleteRef.current;
    itemRevealCompleteRef.current = null;
    setRevealedEvidence(null);
    setRevealedLines([]);
    onComplete?.();
  };
  const enterStage = (next: Stage) => {
    stageRef.current = next;
    setStage(next);
    playerX.current = 1610;
    timeLeftRef.current = timeLimits[next];
    setRemaining(timeLimits[next]);
    setCollected([]);
    collectedRef.current = [];
    knifeRevealedRef.current = false;
    setKnifeRevealed(false);
    startDialogue(entryLines[next], () => setModeRef('walk'));
    if (stageTimerRef.current !== null) window.clearTimeout(stageTimerRef.current);
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      tremorRef.current('entry');
    }, 320);
  };
  const transitionToStage = (next: Stage) => {
    setModeRef('transition');
    if (stageTimerRef.current !== null) window.clearTimeout(stageTimerRef.current);
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      enterStage(next);
    }, 900);
  };
  const chooseCase = (choice: CaseChoiceId) => {
    if (modeRef.current !== 'choice') return;
    startDialogue(caseOutcomeLines[choice], () => transitionToStage(choice === 'C' ? 1 : 0));
  };
  const collapse = () => { direction.current = 0; setModeRef('collapsed'); };

  const advanceDialogue = () => {
    if (dialogueClosingRef.current) return;
    const finish = () => {
      dialogueClosingRef.current = false;
      setDialogueClosing(false);
      if (dialogueIndex < dialogue.length - 1) {
        setOpeningLineFade(false);
        setDialogueIndex((index) => index + 1);
        return;
      }
      completeRef.current?.();
      completeRef.current = null;
    };
    if (!dialogue[dialogueIndex]?.closingFade) {
      finish();
      return;
    }
    dialogueClosingRef.current = true;
    setDialogueClosing(true);
    if (dialogueCloseTimerRef.current !== null) window.clearTimeout(dialogueCloseTimerRef.current);
    dialogueCloseTimerRef.current = window.setTimeout(() => {
      dialogueCloseTimerRef.current = null;
      finish();
    }, 900);
  };
  advanceRef.current = advanceDialogue;

  const advanceItemReveal = () => {
    if (modeRef.current !== 'itemReveal' || itemRevealExit !== 'idle' || itemMemoryIndex === null) return;
    if (itemMemoryIndex < revealedLines.length - 1) {
      setItemMemoryIndex(itemMemoryIndex + 1);
      return;
    }
    setItemRevealExit('dialogueOut');
    if (itemRevealTimerRef.current !== null) window.clearTimeout(itemRevealTimerRef.current);
    itemRevealTimerRef.current = window.setTimeout(() => {
      setItemMemoryIndex(null);
      setItemRevealExit(stageRef.current === 0 ? 'toBag' : 'itemOut');
      itemRevealTimerRef.current = window.setTimeout(() => {
        itemRevealTimerRef.current = null;
        finishItemReveal();
      }, 900);
    }, 900);
  };
  itemRevealAdvanceRef.current = advanceItemReveal;

  useEffect(() => {
    if (!sceneRevealComplete || openingStartedRef.current) return;
    openingStartedRef.current = true;
    setOpeningLineFade(true);
    startDialogue(entryLines[0], () => setModeRef('walk'));
  }, [sceneRevealComplete]);

  useEffect(() => {
    if (mode !== 'itemReveal') {
      setItemMemoryIndex(null);
      setItemRevealExit('idle');
      return;
    }
    setItemMemoryIndex(null);
    setItemRevealExit('idle');
    const timer = window.setTimeout(() => setItemMemoryIndex(0), 900);
    return () => window.clearTimeout(timer);
  }, [mode]);

  function evidencePosition(targetStage: Stage, item: Evidence) {
    const offset = tabletopPositions[item.id];
    const desk = officeDeskRef.current;
    return targetStage === 1 && offset !== undefined && desk
      ? desk.offsetLeft + desk.offsetWidth * offset / 100 + Math.min(106, desk.offsetWidth * .4) / 2
      : item.x;
  }

  const interact = (id: string, source: 'keyboard' | 'pointer' = 'pointer') => {
    if (modeRef.current !== 'walk') return;
    const currentStage = stageRef.current;
    if (id === 'friend') {
      if (currentStage !== 2 || knifeRevealedRef.current || Math.abs(playerX.current - FRIEND_X) > 118) return;
      startDialogue(friendConfrontation, () => setModeRef('knifeDrop'));
      return;
    }
    if (id === 'exit') {
      if (Math.abs(playerX.current - 80) > 118) return;
      if (collectedRef.current.length !== evidence[currentStage].length) return;
      if (currentStage < 2) {
        setModeRef('transition');
        window.setTimeout(() => enterStage((currentStage + 1) as Stage), 450);
      } else {
        setModeRef('transition');
        onMemoryComplete();
      }
      return;
    }
    const clue = evidence[currentStage].find((item) => item.id === id);
    if (id === 'secondKnife' && !knifeRevealedRef.current) return;
    if (clue && (source === 'keyboard' ? keyboardEvidenceRef.current !== clue.id : hoverableEvidenceRef.current !== clue.id)) return;
    if (!clue || collectedRef.current.includes(clue.id)) return;
    if (currentStage === 0) {
      const willFindAll = collectedRef.current.length + 1 === evidence[0].length;
      tremorRef.current(willFindAll ? 'entry' : 'clue');
      openItemReveal(clue, clue.lines, () => {
        const next = [...collectedRef.current, clue.id];
        collectedRef.current = next;
        setCollected(next);
        if (willFindAll) startDialogue(postEvidenceLines, () => setModeRef('choice'));
        else setModeRef('walk');
      });
      return;
    }
    const next = [...collectedRef.current, clue.id];
    collectedRef.current = next;
    setCollected(next);
    const allFound = next.length === evidence[currentStage].length;
    tremorRef.current(allFound ? 'entry' : 'clue');
    const revealLines = allFound
      ? [...clue.lines, { speaker: 'mengpo' as const, text: currentStage === 1 ? '这些线索已经拼出账目的真相。空间又开始震动，出口在左边。' : '我终于知道他为何记住那场死亡，却不肯提起自己先动了杀念。记忆正在松动，先从左侧离开。' }]
      : clue.lines;
    openItemReveal(clue, revealLines, () => setModeRef('walk'));
  };
  interactRef.current = interact;

  useEffect(() => {
    if (mode !== 'knifeDrop') return;
    const timer = window.setTimeout(() => {
      knifeRevealedRef.current = true;
      setKnifeRevealed(true);
      modeRef.current = 'walk';
      setMode('walk');
    }, KNIFE_DROP_MS);
    return () => window.clearTimeout(timer);
  }, [mode]);

  useEffect(() => {
    if (completeRef.current === null) completeRef.current = () => { modeRef.current = 'walk'; setMode('walk'); };
  }, []);

  useEffect(() => {
    void initializeNativeVibration();
    const entryTimer = window.setTimeout(() => tremorRef.current('entry'), 650);
    const onPageHide = () => disposeNativeBridge();
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearTimeout(entryTimer);
      if (hapticTimerRef.current !== null) window.clearTimeout(hapticTimerRef.current);
      if (stageTimerRef.current !== null) window.clearTimeout(stageTimerRef.current);
      if (dialogueCloseTimerRef.current !== null) window.clearTimeout(dialogueCloseTimerRef.current);
      if (itemRevealTimerRef.current !== null) window.clearTimeout(itemRevealTimerRef.current);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (bagOpenRef.current) return;
      const key = event.key.toLowerCase();
      if ((key === 'a' || key === 'arrowleft') && modeRef.current === 'walk') {
        direction.current = -1;
        setFacing('left');
        event.preventDefault();
      } else if ((key === 'd' || key === 'arrowright') && modeRef.current === 'walk') {
        direction.current = 1;
        setFacing('right');
        event.preventDefault();
      } else if (!event.repeat && (key === 'f' || key === ' ')) {
        if (modeRef.current === 'dialogue') advanceRef.current();
        else if (modeRef.current === 'itemReveal') itemRevealAdvanceRef.current();
        else if (modeRef.current === 'walk') {
          if (keyboardEvidenceRef.current) interactRef.current(keyboardEvidenceRef.current, 'keyboard');
          else if (nearbyRef.current) interactRef.current(nearbyRef.current, 'keyboard');
        }
      } else if (!event.repeat && key === 'escape') onExitRef.current();
    };
    const up = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ((key === 'a' || key === 'arrowleft') && direction.current < 0) direction.current = 0;
      if ((key === 'd' || key === 'arrowright') && direction.current > 0) direction.current = 0;
    };
    const blur = () => { direction.current = 0; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    let raf = 0;
    let previous = 0;
    let lastSecond = -1;
    let shakeElapsed = 0;
    let shakeActiveFor = 0;
    let lastStage = stageRef.current;
    let hasLeftDialogue = false;
    let wasWalking = false;
    const frame = (now: number) => {
      const dt = previous === 0 ? 0 : Math.min(50, now - previous) / 1000;
      previous = now;
      const viewport = viewportRef.current;
      const world = worldRef.current;
      const player = playerRef.current;
      if (viewport && world && player) {
        const previousPlayerX = playerX.current;
        const memoryActive = modeRef.current === 'walk' && !bagOpenRef.current;
        if (memoryActive) {
          playerX.current = Math.max(70, Math.min(MAP_WIDTH - 50, playerX.current + direction.current * 250 * dt));
          timeLeftRef.current = Math.max(0, timeLeftRef.current - dt);
          const seconds = Math.ceil(timeLeftRef.current);
          if (seconds !== lastSecond) { lastSecond = seconds; setRemaining(seconds); }
          if (timeLeftRef.current <= 0) collapse();
        } else {
          direction.current = 0;
          if (keyboardEvidenceRef.current !== null || hoverableEvidenceRef.current !== null) {
            keyboardEvidenceRef.current = null;
            hoverableEvidenceRef.current = null;
            setKeyboardEvidence(null);
            setHoverableEvidence(null);
          }
        }
        const walking = memoryActive && direction.current !== 0 && Math.abs(playerX.current - previousPlayerX) > 0.001;
        if (walking !== wasWalking) {
          wasWalking = walking;
          setMengpoWalking('gu-memory', walking);
        }
        if (memoryActive) {
          if (!hasLeftDialogue) {
            hasLeftDialogue = true;
            shakeElapsed = 0;
            tremorRef.current('entry');
          }
          if (lastStage !== stageRef.current) {
            lastStage = stageRef.current;
            shakeElapsed = 0;
            hasLeftDialogue = true;
          }
          shakeElapsed += dt;
          shakeActiveFor = Math.max(0, shakeActiveFor - dt);
          const currentSettings = settingsRef.current;
          const earlyInterval = Math.max(1.2, currentSettings.earlyInterval);
          const shakeInterval = timeLeftRef.current <= 12
            ? Math.max(1.1, earlyInterval * .58)
            : stageRef.current === 0
              ? earlyInterval
              : stageRef.current === 1
                ? earlyInterval * 1.35
                : earlyInterval * 2;
          if (shakeActiveFor === 0 && shakeElapsed >= shakeInterval) {
            tremorRef.current(timeLeftRef.current <= 12 ? 'urgent' : 'ambient');
            shakeActiveFor = .62;
            shakeElapsed = 0;
          }
        } else {
          hasLeftDialogue = false;
          shakeActiveFor = Math.max(0, shakeActiveFor - dt);
        }
        if (shakeActiveFor === 0) viewport.closest('.gu-chapter')?.classList.remove('gu-shake');
        const cameraX = Math.max(0, Math.min(MAP_WIDTH - viewport.clientWidth, playerX.current - viewport.clientWidth * .47));
        world.dataset.friendFacing = playerX.current < FRIEND_X ? 'left' : 'right';
        player.style.left = `${playerX.current}px`;
        player.classList.toggle('walking', walking);
        world.style.transform = `translate3d(${-cameraX}px,0,0)`;
        const evidenceDistances = evidence[stageRef.current]
          .filter((item) => !collectedRef.current.includes(item.id) && (item.id !== 'secondKnife' || knifeRevealedRef.current))
          .map((item) => ({ id: item.id, distance: Math.abs(playerX.current - evidencePosition(stageRef.current, item)) }));
        const nextKeyboardEvidence = memoryActive
          ? evidenceDistances.filter((target) => target.distance <= EVIDENCE_KEY_INTERACT_DISTANCE).sort((a, b) => a.distance - b.distance)[0]?.id ?? null
          : null;
        const nextHoverableEvidence = memoryActive
          ? evidenceDistances.filter((target) => target.distance <= EVIDENCE_HOVER_DISTANCE).sort((a, b) => a.distance - b.distance)[0]?.id ?? null
          : null;
        if (keyboardEvidenceRef.current !== nextKeyboardEvidence) {
          keyboardEvidenceRef.current = nextKeyboardEvidence;
          setKeyboardEvidence(nextKeyboardEvidence);
        }
        if (hoverableEvidenceRef.current !== nextHoverableEvidence) {
          hoverableEvidenceRef.current = nextHoverableEvidence;
          setHoverableEvidence(nextHoverableEvidence);
        }
        const targets: Array<{ id: string; x: number }> = [
          ...(stageRef.current === 2 && !knifeRevealedRef.current ? [{ id: 'friend', x: FRIEND_X }] : []),
          ...(collectedRef.current.length === evidence[stageRef.current].length ? [{ id: 'exit', x: 80 }] : []),
        ];
        const nextNearby = targets.map((target) => ({ ...target, distance: Math.abs(playerX.current - target.x) }))
          .filter((target) => target.distance <= 118)
          .sort((a, b) => a.distance - b.distance)[0]?.id ?? null;
        nearbyRef.current = nextNearby;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      stopMengpoWalking('gu-memory');
    };
  }, []);

  const currentEvidence = evidence[stage];
  const visibleEvidence = currentEvidence.filter((item) => item.id !== 'secondKnife' || knifeRevealed);
  const droppingKnife = mode === 'knifeDrop' ? currentEvidence.find((item) => item.id === 'secondKnife') : undefined;
  const line = dialogue[dialogueIndex];
  const itemMemoryLine = mode === 'itemReveal' && itemRevealExit !== 'itemOut' && itemRevealExit !== 'toBag' && itemMemoryIndex !== null
    ? revealedLines[itemMemoryIndex]
    : null;
  const allCollected = collected.length === currentEvidence.length;
  const clueBagItems = collected.map((id) => ({
    id,
    title: Object.values(evidence).flat().find((item) => item.id === id)?.label ?? id,
  }));
  const renderEvidence = (item: Evidence, tabletop?: number) => {
    const placement = tabletop !== undefined ? ' gu-evidence-on-desk' : item.id === 'letter' ? ' gu-evidence-floor-letter' : '';
    return <button key={item.id} className={`gu-evidence gu-evidence-${item.shape} gu-evidence-with-art${placement} ${keyboardEvidence === item.id ? 'gu-evidence-keyboard-nearby' : ''} ${hoverableEvidence === item.id ? 'gu-evidence-hover-range' : ''} ${collected.includes(item.id) ? 'found' : ''}`} style={{ left: tabletop === undefined ? item.x : `${tabletop}%` }} onClick={() => interactRef.current(item.id, 'pointer')} aria-label={`调查${item.label}`}>
      <img className="gu-evidence-sprite" src={asset(`./gu-memory/evidence-${item.id}.png`)} alt="" draggable={false}/>
      <i>{collected.includes(item.id) ? '✓' : '?'}</i><b>{item.label}</b>
    </button>;
  };

  return <section className={`gu-chapter ${remaining <= 12 && mode === 'walk' ? 'gu-crumbling' : ''}${mode === 'transition' ? ' gu-transition' : ''}`}>
    <>
      <div className={`gu-viewport ${remaining <= 12 && mode === 'walk' ? 'gu-crumbling' : ''}`} ref={viewportRef}>
        <div className={`gu-world gu-world-${stage}`} ref={worldRef} style={{ width: MAP_WIDTH }}>
          <div className="gu-office-wall"/><div className="gu-office-floor"/>
          {officeArt.map(({ asset: propName, x, bottom, height }) => (
            <img className="gu-office-prop" key={propName} src={asset(`./gu-memory/${propName}.png`)} style={{ left: x, bottom: `${bottom}%`, height: `${height}%` }} alt="" draggable={false}/>
          ))}
          <div className="gu-office-furniture gu-office-cupboard" aria-hidden="true">
            <img className="gu-furniture-base" src={asset('./gu-memory/low-cupboard.png')} alt=""/>
            <img className="gu-cupboard-plant" src={asset('./gu-memory/potted-plant.png')} alt=""/>
            <img className="gu-cupboard-documents" src={asset('./gu-memory/cabinet-documents.png')} alt=""/>
          </div>
          <div className="gu-office-furniture gu-office-desk" ref={officeDeskRef}>
            <img className="gu-furniture-base" src={asset('./gu-memory/long-desk.png')} alt=""/>
            <img className="gu-desk-documents" src={asset('./gu-memory/desk-documents.png')} alt=""/>
            <img className="gu-desk-lamp" src={asset('./gu-memory/desk-lamp.png')} alt=""/>
            {stage === 1 && currentEvidence.filter((item) => tabletopPositions[item.id] !== undefined).map((item) => renderEvidence(item, tabletopPositions[item.id]))}
          </div>
          {stage === 2 && <div className="gu-office-night-light" aria-hidden="true"/>}
          {stage === 2 && !knifeRevealed
            ? <button className="gu-memory-npc gu-friend-interact" type="button" style={{ left: FRIEND_X }} onClick={() => interactRef.current('friend')} aria-label="与记忆中的朋友对话"><img src={asset('./art-test/gu-friend-portrait.png')} alt="" draggable={false}/></button>
            : stage !== 0 && <div className="gu-memory-npc" style={{ left: FRIEND_X }}><img src={asset('./art-test/gu-friend-portrait.png')} alt="" draggable={false}/></div>}
          {visibleEvidence.filter((item) => stage !== 1 || tabletopPositions[item.id] === undefined).map((item) => renderEvidence(item))}
          {droppingKnife && <img className="gu-dagger-drop" src={asset('./gu-memory/evidence-secondKnife.png')} style={{ left: droppingKnife.x, animationDuration: `${KNIFE_DROP_MS}ms` }} alt="" draggable={false}/>}
          {allCollected && <button className="gu-exit open" style={{ left: 80 }} onClick={() => interactRef.current('exit')} aria-label="左侧记忆出口">
            <i>←</i><b>{t('前往更早的记忆')}</b>
          </button>}
          <div className={`gu-player ${facing === 'left' ? 'face-left' : ''}`} ref={playerRef} aria-label="小孟婆的观测影子"><i className="gu-player-sprite"/></div>
        </div>
      </div>
      <ClueBagButton
        open={bagOpen}
        onOpenChange={setBagOpen}
        items={clueBagItems}
        variant={stage === 0 ? 'memory-glass' : 'list'}
        memoryLabel="顾沉的记忆镜匣"
        memorySlots={stage === 0 ? [
          { id: 'corpse', title: '顾沉的尸体', image: './gu-memory/evidence-corpse.png', shard: './ui/glass-shards/lin-photo.png', mask: './ui/glass-shards/lin-photo-mask.png', placement: 'photo' },
          { id: 'knife', title: '带血的匕首', image: './gu-memory/evidence-knife.png', shard: './ui/glass-shards/lin-poster.png', mask: './ui/glass-shards/lin-poster-mask.png', placement: 'poster' },
          { id: 'cup', title: '破碎的茶杯', image: './gu-memory/evidence-cup.png', shard: './ui/glass-shards/lin-files.png', mask: './ui/glass-shards/lin-files-mask.png', placement: 'files' },
        ] : []}
      />
      <TaskGuide variant="chapter-one" ready={mode === 'walk'} eyebrow="关键证据" title={t(stageNames[stage])} description={allCollected ? '证据已齐，沿地图左侧找到出口。' : stage === 2 && !knifeRevealed ? '靠近记忆中的朋友，听听他怎么说。' : '找到全部物证，再从左侧出口离开。记忆将间歇震动，并在倒计时结束后崩塌。'} items={visibleEvidence.map((item) => ({
        id: item.id,
        label: item.label,
        complete: collected.includes(item.id),
        detail: collected.includes(item.id) ? '已找到' : '待调查',
      }))}/>
      <div className="gu-collapse-shade"/>
    </>
    {mode === 'dialogue' && line && <>
      <DialogueAdvanceLayer onAdvance={advanceDialogue} locked={dialogueClosing} hint=""/>
      <div key={`${stage}-${dialogueIndex}-${line.text}`} className={`gu-dialogue voice-${line.speaker}${line.speaker === 'narrator' ? ' is-narrator' : ''}${line.openingFade || openingLineFade && stage === 0 && dialogueIndex === 0 ? ' is-opening-line' : ''}${dialogueClosing ? ' is-closing-fade' : ''}`}>
        {line.speaker === 'friend' ? <div className="vn-bust gu-friend-bust"><img src={asset(`./art-test/${cast.friend.portrait}-portrait.png`)} alt="" draggable={false}/></div> : cast[line.speaker].portrait ? <img className="vn-bust" src={asset(`./art-test/${cast[line.speaker].portrait}-portrait.png`)} alt="" draggable={false}/> : null}
        <div className="gu-dialogue-box"><div className="gu-name"><small>{t('顾沉的过往')}</small><strong>{t(cast[line.speaker].name)}</strong>{line.speaker !== 'narrator' && <span>{t(cast[line.speaker].role)}</span>}</div><p>{t(line.text)}</p></div>
      </div>
    </>}
    {mode === 'itemReveal' && revealedEvidence && <section className={`gu-item-reveal gu-item-reveal-${revealedEvidence.id} gu-item-reveal-stage-${stage}${itemRevealExit === 'itemOut' ? ' is-leaving' : ''}${itemRevealExit === 'toBag' ? ' is-to-bag' : ''}`} aria-label={t(revealedEvidence.label)}>
      <article className="gu-item-reveal-card">
        <header className="gu-item-reveal-item">
          <div className="gu-item-reveal-visual"><img src={asset(`./gu-memory/evidence-${revealedEvidence.id}.png`)} alt={t(revealedEvidence.label)} draggable={false}/></div>
          <h2>{t(revealedEvidence.label)}</h2>
        </header>
      </article>
    </section>}
    {itemMemoryLine && <>
      <DialogueAdvanceLayer onAdvance={advanceItemReveal} locked={itemRevealExit !== 'idle'} hint=""/>
      <div key={`${revealedEvidence?.id}-${itemMemoryIndex}`} className={`gu-dialogue gu-item-memory-dialogue voice-${itemMemoryLine.speaker}${itemMemoryLine.speaker === 'narrator' ? ' is-narrator' : ''} is-opening-line${itemRevealExit === 'dialogueOut' ? ' is-memory-leaving' : ''}`}>
        {itemMemoryLine.speaker === 'friend' ? <div className="vn-bust gu-friend-bust"><img src={asset(`./art-test/${cast.friend.portrait}-portrait.png`)} alt="" draggable={false}/></div> : cast[itemMemoryLine.speaker].portrait ? <img className="vn-bust" src={asset(`./art-test/${cast[itemMemoryLine.speaker].portrait}-portrait.png`)} alt="" draggable={false}/> : null}
        <div className="gu-dialogue-box"><div className="gu-name"><small>{t('顾沉的过往')}</small><strong>{t(cast[itemMemoryLine.speaker].name)}</strong>{itemMemoryLine.speaker !== 'narrator' && <span>{t(cast[itemMemoryLine.speaker].role)}</span>}</div><p>{t(itemMemoryLine.text)}</p></div>
      </div>
    </>}
    {mode === 'choice' && <section className="interview-choice-panel gu-case-choice" aria-label={t('选择破绽')}>
      <div className="interview-choice-duo">
        {caseChoices.map((choice) => <button key={choice.id} onClick={() => chooseCase(choice.id)}>
          <b>{choice.id}</b><span>{t(choice.label)}</span>
        </button>)}
      </div>
    </section>}
    {mode === 'collapsed' && <section className="gu-result"><small>{t("记忆空间崩塌")}</small><h2>{t("线索还没来得及拼完整")}</h2><p>{t("顾沉的记忆拒绝继续显现。重新进入这一段，再寻找遗漏的证据。")}</p><button onClick={() => enterStage(stageRef.current)}>{t("重新进入记忆")}</button></section>}
  </section>;
}
