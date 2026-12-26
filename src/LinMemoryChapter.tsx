import { useUiText } from "./language";
import { asset } from './assetUrls';
import { useEffect, useRef, useState } from 'react';
import DialogueAdvanceLayer from './components/DialogueAdvanceLayer';
import TaskGuide from './components/TaskGuide';
import ClueBagButton from './components/ClueBagButton';
import { setMengpoWalking, stopMengpoWalking } from './mengpoWalkAudio';
import './lin-memory.css';

type Speaker = 'mengpo' | 'lin' | 'passerby' | 'neighbor' | 'narrator' | 'host' | 'staff';
type Line = { speaker: Speaker; text: string; name?: string; role?: string; openingFade?: boolean; closingFade?: boolean };
type DialogueKind = 'opening' | 'sceneOneMurmur' | 'sceneOneTalk' | 'photoAfterglow' | 'firstStreetGuide' | 'despairGuide' | 'sceneTwo' | 'studioGuide' | 'longSilenceIntro' | 'longSilenceEdge' | 'laterLin' | 'archiveGuide' | 'vignette' | 'clue' | 'truth';
type Mode = 'dialogue' | 'walk' | 'itemReveal' | 'benchWait' | 'benchAutoWalk' | 'studioGuideStop' | 'studioGuideWalk' | 'studioGuidePause' | 'longSilenceWalkStop' | 'longSilenceWalkTrigger' | 'archiveGuideStop';
type ClueId = 'photo' | 'poster' | 'files';
type VignetteId = 'searchFailed' | 'mediaInvite' | 'donation' | 'eventFocus';
type Clue = { label: string; x: number; kind: string };
const SCENE_WIDTH = 1800;
const ROAD_WIDTH = 1300;
const SCENE_TWO_START = SCENE_WIDTH + ROAD_WIDTH;
const SCENE_THREE_START = SCENE_TWO_START + SCENE_WIDTH + ROAD_WIDTH;
const MAP_WIDTH = SCENE_THREE_START + SCENE_WIDTH;
const ZONE_WIDTH = SCENE_WIDTH;
const VIEW_WIDTH = 1280;
const PLAYER_START_X = 180;
const PLAYER_WALK_SPEED = 225;
const SECOND_STREET_BENCH_APPROACH_X = 1318;
const SECOND_STREET_BENCH_X = 1458;
const CHARACTER_BODY_WIDTH = 70.5;
const INVITATION_PAIR_SHIFT_X = 110;
// 触发点与自动行走落点一起右移一个身位，保持两点间距不变。
const STUDIO_GUIDE_X = SCENE_TWO_START - INVITATION_PAIR_SHIFT_X - CHARACTER_BODY_WIDTH * 2;
const STUDIO_GUIDE_APPROACH_X = STUDIO_GUIDE_X - CHARACTER_BODY_WIDTH * 2;
const STUDIO_GUIDE_STOP_MS = 300;
const STUDIO_GUIDE_PAUSE_MS = 1000;
const ROAD_TWO_LIN_LOCAL_X = Math.round(ROAD_WIDTH * 2 / 3);
const ROAD_TWO_LIN_X = SCENE_TWO_START + SCENE_WIDTH + ROAD_TWO_LIN_LOCAL_X;
const LONG_SILENCE_INTRO_X = SCENE_TWO_START + SCENE_WIDTH - 260 - CHARACTER_BODY_WIDTH;
const ARCHIVE_GUIDE_APPROACH_X = SCENE_THREE_START - CHARACTER_BODY_WIDTH * 3;
const ARCHIVE_GUIDE_PAUSE_MS = 1000;
const LIN_OPENING_X = 470;
const LIN_ORIGINAL_CHASE_END_X = 655;
const PASSERBY_ORIGINAL_X = 700;
const LIN_CHASE_DISTANCE_RATIO = 2 / 3;
const LIN_CHASE_DISTANCE = (LIN_ORIGINAL_CHASE_END_X - LIN_OPENING_X) * LIN_CHASE_DISTANCE_RATIO;
const LIN_CHASE_END_X = LIN_OPENING_X + LIN_CHASE_DISTANCE;
const ORIGINAL_OPENING_GAP = PASSERBY_ORIGINAL_X - LIN_ORIGINAL_CHASE_END_X;
const PASSERBY_OPENING_X = LIN_CHASE_END_X + ORIGINAL_OPENING_GAP * 2;
const DIALOGUE_TRIGGER_DISTANCE = Math.abs(LIN_OPENING_X - PLAYER_START_X) / 2;
const LATER_LIN_TRIGGER_X = ROAD_TWO_LIN_X - DIALOGUE_TRIGGER_DISTANCE;
const LONG_SILENCE_STOP_X = LATER_LIN_TRIGGER_X - CHARACTER_BODY_WIDTH * 3;
const CLUE_KEY_INTERACT_DISTANCE = 56;
const INTERVIEW_TRIGGER_X = SCENE_TWO_START + 570;

const cast: Record<Speaker, { name: string; role: string; color: string; clothes: string; portrait?: string }> = {
  mengpo: { name: '小孟婆', role: '新任引渡人', color: '#e6cba8', clothes: '#9e6552', portrait: 'mengpo' },
  lin: { name: '林秀', role: '记忆中的母亲', color: '#d9b69c', clothes: '#65766c', portrait: 'lin' },
  passerby: { name: '路人', role: '街巷行人', color: '#b7a99a', clothes: '#595765' },
  neighbor: { name: '邻居', role: '', color: '#c2b19f', clothes: '#65606a' },
  narrator: { name: '旁白', role: '', color: '#d7c5ad', clothes: '#56505a' },
  host: { name: '节目主持人', role: '寻亲节目', color: '#dfc9a7', clothes: '#78554f' },
  staff: { name: '工作人员', role: '电话中的声音', color: '#c3b6a3', clothes: '#5b6470' },
};

const openingLines: Line[] = [
  { speaker: 'mengpo', text: '看来我已经进入林秀执念伊始的时刻，看周围的景象，此时应当是几十年前吧？' },
  { speaker: 'mengpo', text: '前面那个似乎是林秀？她的神色看起来不大对，过去看看她在做什么吧。' },
];
const sceneOneMurmur: Line[] = [
  { speaker: 'lin', role: '', text: '走失的地方......先去走失的地方问问吧。' },
  { speaker: 'narrator', text: '林秀努力抑制着发颤的身体。她已经不记得自己是怎样出了家门，回过神时已站在街边愣了许久，手中攥着上周刚带女儿拍的照片。她努力定神，朝着街边一个坐店的女子走去。' },
];
const sceneOneTalk: Line[] = [
  { speaker: 'lin', role: '', text: '姐，您见过照片上的这个小孩吗？' },
  { speaker: 'passerby', role: '', text: '（看了眼照片）我有点印象，应该下午的时候吧，这个小姑娘让个女的领走了。' },
  { speaker: 'lin', role: '', text: '（连忙）什么样的女的？' },
  { speaker: 'passerby', role: '', text: '没什么印象了，反正小姑娘肯定是这个小姑娘，扎的小辫都一模一样的。' },
  { speaker: 'narrator', text: '那正是林秀在女儿出门前亲手为她扎的，林秀终于忍不住要流泪，她强忍着道了谢，逃也似的跑开了。后面她拿着照片又问了许多人，却再没有什么线索。' },
];
const photoAfterglowLines: Line[] = [
  { speaker: 'mengpo', text: '那张照片，应当是她在忘川旁拿出来的那一张吧。' },
  { speaker: 'mengpo', text: '（小孟婆伸手触碰了一下那张照片。）' },
  { speaker: 'narrator', text: '一段记忆向小孟婆涌来，片刻前发生的事情在她面前摊开。' },
];
const firstStreetGuideLines: Line[] = [
  { speaker: 'mengpo', text: '回忆的流速变得滞涩了。看来此时可获取的线索所剩不多。', openingFade: true },
  { speaker: 'mengpo', text: '继续往前走吧，渡过前方的回忆碎片区，应当就可以进入新的时间线了。', closingFade: true },
];
const despairGuideLines: Line[] = [
  { speaker: 'mengpo', text: '看来从最初时开始，林秀面临的阻碍就非同小可。', openingFade: true },
  { speaker: 'narrator', text: '小孟婆继续向前。原本逼仄的道路不知何时起变得深而无边，像是林秀无数次挣扎汇聚的河流，又像是她无望情绪的回响。' },
  { speaker: 'mengpo', text: '回忆似乎在前方收束了，有什么东西在喧闹......' },
  { speaker: 'narrator', text: '一只瘦弱苍白的手拿起了座机听筒，终止了那锲而不舍的电话铃声。', closingFade: true },
];
const photoRevealContent = {
  title: '女儿旧照',
  memory: [
    { speaker: '林秀', narrator: false, text: '你说什么？' },
    { speaker: '旁白', narrator: true, text: '林秀向来是个温和的人，但哪怕是她，此刻也是满脸惊怒。孩子丢了的消息叫她一时站立不稳，只能扶着墙勉强支撑。' },
    { speaker: '旁白', narrator: true, text: '她母亲似乎小声向她解释着什么，可她已经听不进去。她手中还拿着刚从照相馆拿回来的刚洗出来的照片——那是她本想留给出去玩回来后的女儿的惊喜。' },
    { speaker: '林秀', narrator: false, text: '出去找......我爸一个人怎么找得着？不行，我也要出去！' },
    { speaker: '旁白', narrator: true, text: '说完，她不顾母亲的劝阻，冲出了房门。' },
  ],
} as const;
const sceneTwoLines: Line[] = [
  { speaker: 'staff', name: '节目工作人员', role: '', text: '林女士，这是本期节目的录制酬劳。另外，还有不少观众给您捐了款，希望能帮您继续寻找女儿。', openingFade: true },
  { speaker: 'lin', role: '', text: '（接过信封，有些意外）这么多……真的太感谢大家了！' },
  { speaker: 'narrator', text: '当夜，她在邮政局门前踌躇了许久，最终还是在汇票上填下了父母的住址。怨也好，恨也罢，她从来没有那样的资格。于是她只好对自己说，这都是为了女儿。' },
  { speaker: 'narrator', text: '如果当年她争气一点，再多争取一点，女儿或许就无需托付给他人，更不会遭遇此种不幸。她能照顾好家人，才能证明自己照顾得好女儿。', closingFade: true },
];
const studioGuideLines: Line[] = [
  { speaker: 'narrator', text: '短暂的收束之后，记忆再次拉长、拉远，无形之中，茫然与犹豫冒了头。', openingFade: true },
  { speaker: 'narrator', text: '而她紧紧抓着这珍贵的收束，如同抓着风筝的线，线的另一头，她所回避的现实被她遥远地放逐着。' },
  { speaker: 'mengpo', text: '那儿似乎有什么东西紧紧牵连着当下的区域，过去看看吧。', closingFade: true },
];
const longSilenceIntroLines: Line[] = [
  { speaker: 'narrator', text: '从此开始，她的记忆似乎陷入了十数年的沉寂——或者应当说，是大片无意义的、冗长的空白。', closingFade: true },
];
const longSilenceEdgeLines: Line[] = [
  { speaker: 'mengpo', text: '看来这十数年之间，并没有发生什么值得回忆的事。', openingFade: true },
  { speaker: 'mengpo', text: '咦，这是什么？' },
  { speaker: 'narrator', text: '小孟婆终于走到了沉寂的边缘，像是平坦路面上一块不明显的凸起，只有走上去，才能感受到它的不可忽视。', closingFade: true },
];
const laterLinLines: Line[] = [
  { speaker: 'lin', text: '怎么才这个点......', openingFade: true },
  { speaker: 'narrator', text: '她置身旅馆。从三年前母亲离世后，她就已经搬去邻市，不怎么回家，若不是一个月前父亲去世，她也无需这样奔波打点后事。' },
  { speaker: 'narrator', text: '为着打点后事，寻女的进程也被耽搁下来。她不是没有试着强打精神参与，可在此刻，杳无音讯变得格外令人难以忍受。' },
  { speaker: 'lin', text: '（喃喃自语）既然这边的事办好了，明天开始，也该重新把进度拾起来了。' },
  { speaker: 'narrator', text: '不知所措的情绪弥漫在空气中，可她强迫自己不去感受。是了，只要她还在努力，意义或许就会从中生发——她这样安慰着自己。', closingFade: true },
];
const archiveGuideLines: Line[] = [
  { speaker: 'narrator', text: '然而此后又是漫长的沉寂，小孟婆一路向前，最终来到林秀自身生命的终点。' },
  { speaker: 'mengpo', text: '前方就是林秀记忆的最深处了，我或许可以在那儿完整梳理一下她的一生。' },
  { speaker: 'narrator', text: '小孟婆推开记忆的门扉，林秀一生最重要的东西如同博物馆中的陈列，带着岁月的痕迹向她诉说着。' },
];
const clueLines: Record<ClueId, Line[]> = {
  photo: [
    { speaker: 'mengpo', text: '一张旧照片。照片里的女孩笑得很亮，边角已经被反复摩挲得发白。' },
    { speaker: 'lin', text: '我那时候每天都带着她的照片出门。只要有人说见过相似的孩子，我就立刻赶过去。' },
    { speaker: 'mengpo', text: '最初的她，确实没有放弃寻找。' },
  ],
  poster: [
    { speaker: 'mengpo', text: '几张寻亲节目海报。林秀的采访照贴在醒目的位置。' },
    { speaker: 'lin', text: '那段时间，很多人愿意帮我。有人寄来线索，也有人给我路费和捐助。' },
    { speaker: 'mengpo', text: '采访和活动一场接一场地排了下来。寻亲逐渐成了她生活里最重要的事。' },
  ],
  files: [
    { speaker: 'mengpo', text: '资料堆得很高。最下面的几封线索信已经泛黄，旁边却放着最近的采访安排。' },
    { speaker: 'staff', text: '林女士，刚收到一条新的寻人线索。提供者说可能在邻市，您愿意去确认吗？' },
    { speaker: 'lin', text: '最近实在抽不开身，过段时间再说吧。' },
    { speaker: 'staff', text: '那今晚的节目和采访，我先替您确认了。' },
    { speaker: 'lin', text: '好，麻烦你了。' },
    { speaker: 'mengpo', text: '她不再像从前那样立刻核实线索，却仍然积极参加活动、接受采访。' },
  ],
};
const truthLines: Line[] = [
  { speaker: 'narrator', text: '林秀确实真心寻找失踪的女儿。她对女儿有思念，更有愧疚。自己太过软弱，既无法责怪父母丈夫，更无法放过自己。', openingFade: true },
  { speaker: 'narrator', text: '她坚持上寻亲节目，收取善款改善生活，其实是潜意识里想要补偿自己不幸的女儿。' },
  { speaker: 'narrator', text: '她要证明自己有养育女儿的能力，这样她才得以堂堂正正表达自己对女儿的爱。' },
  { speaker: 'narrator', text: '但也正因如此，她又难以不被亲情所束缚，无法背弃生养之恩。' },
  { speaker: 'narrator', text: '于是她只能不停地扮演爱女儿的自己来养活一双父母，直到最后榨干了自己的心力。' },
  { speaker: 'narrator', text: '她并非不爱女儿，但找寻女儿对于现在的她而言，已经是超乎感情的执念。如果放弃，等同于是放弃了自己的整个人生。' },
  { speaker: 'mengpo', text: '这就是林秀最终的答案了，接下来应当去看金万山还隐藏了什么秘密。', closingFade: true },
];
// 双人片段的触发点取两人中更靠左者；收到捐助时工作人员位于林秀左侧，因此使用工作人员的位置。
const vignetteMeta: Record<VignetteId, { x: number; label: string; lines: Line[] }> = {
  searchFailed: { x: SCENE_WIDTH + 250, label: '寻人无果', lines: [
    { speaker: 'neighbor', text: '（路过看到她）这都一个多月了，还是没有消息吗？', openingFade: true },
    { speaker: 'lin', role: '', text: '没有……但是会有的，一定会有的。' },
    { speaker: 'narrator', text: '忙碌中的林秀，正强迫着自己不去想自己与父母之间越发频繁的争吵，以及丈夫已经多日未归的事实。', closingFade: true },
  ] },
  mediaInvite: { x: SCENE_WIDTH + 740, label: '节目邀请', lines: [
    { speaker: 'staff', name: '节目工作人员', role: '', text: '林女士，我们想邀请您参加一期寻亲节目，通过电视向更多观众介绍您女儿的情况，扩大寻找范围。', openingFade: true },
    { speaker: 'lin', role: '', text: '真的吗？谢谢你们，真的谢谢你们！我随时都可以参与录制，只要能多一些人帮我找她就好！' },
    { speaker: 'narrator', text: '她情不自禁流出眼泪，手中攥紧了女儿的照片。虔诚者，或许当真会得到回报。虔诚之下，愧疚与罪恶，似乎都成了可以弥补的东西。', closingFade: true },
  ] },
  donation: { x: SCENE_TWO_START + SCENE_WIDTH + 220, label: '节目酬劳与捐助', lines: [
    { speaker: 'staff', text: '林女士，这是本期节目的录制酬劳。另外，还有不少观众给您捐了款，希望能帮您继续寻找女儿。' },
    { speaker: 'lin', text: '这么多……真的太感谢大家了！' },
  ] },
  eventFocus: { x: SCENE_TWO_START + SCENE_WIDTH + 850, label: '活动与线索', lines: [
    { speaker: 'staff', text: '林女士，最近有观众提供了一条疑似您女儿的线索，您要不要抽空去核实一下？' },
    { speaker: 'lin', text: '这几天已经安排了采访和活动，等忙完这阵子再说吧。' },
    { speaker: 'staff', text: '好的。另外，下周还有一场寻亲活动，您愿意继续参加吗？' },
    { speaker: 'lin', text: '当然，麻烦您帮我留个位置。' },
  ] },
};
const clueMeta: Record<ClueId, Clue> = {
  photo: { label: '女儿旧照片', x: SCENE_THREE_START + 250, kind: 'photo' },
  poster: { label: '寻亲节目海报', x: SCENE_THREE_START + 800, kind: 'poster' },
  files: { label: '积压的寻亲资料', x: SCENE_THREE_START + 1350, kind: 'files' },
};
const clueBagDetails: Partial<Record<ClueId, { title: string; description?: string; note?: string }>> = {
  photo: {
    title: '女儿旧照',
    description: '一张她带女儿去照相馆拍下的照片，在那个时代是不可多得的珍贵留存。',
    note: '女儿走失后，她不愿怨恨父母，不敢怨恨丈夫，于是她只能怨恨自己，寻找是对女儿的亏欠，也是对自己的惩罚。',
  },
};

export default function LinMemoryChapter({
  onExit,
  onMemoryComplete,
  chaseSpeed = 90,
  bgmSrc = './audio/lin-memory-loop.mp3',
  musicEnabled = true,
  bgmVolume = .45,
  sceneRevealComplete = true,
}: {
  onExit: () => void;
  onMemoryComplete: () => void;
  chaseSpeed?: number;
  bgmSrc?: string;
  musicEnabled?: boolean;
  bgmVolume?: number;
  sceneRevealComplete?: boolean;
}) {
  const t = useUiText();
  const bgmRef = useRef<HTMLAudioElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const playerX = useRef(PLAYER_START_X);
  const direction = useRef(0);
  const modeRef = useRef<Mode>('dialogue');
  const progressRef = useRef(0);
  const investigatedRef = useRef<ClueId[]>([]);
  const heardVignettesRef = useRef<VignetteId[]>([]);
  const keyboardClueRef = useRef<ClueId | null>(null);
  const hoverableClueRef = useRef<ClueId | null>(null);
  const bagOpenRef = useRef(false);
  const advanceRef = useRef<() => void>(() => {});
  const interactRef = useRef<(id: ClueId, source?: 'keyboard' | 'pointer') => void>(() => {});
  const photoRevealAdvanceRef = useRef<() => void>(() => {});
  const timerRef = useRef<number | null>(null);
  const lineTimerRef = useRef<number | null>(null);
  const itemExitTimerRef = useRef<number | null>(null);
  const benchWaitTimerRef = useRef<number | null>(null);
  const studioGuideTimerRef = useRef<number | null>(null);
  const archiveGuideTimerRef = useRef<number | null>(null);
  const openingStartedRef = useRef(false);
  const linSceneStartedRef = useRef(false);
  const linOpeningWalkStartedRef = useRef(false);
  const firstStreetGuideStartedRef = useRef(false);
  const interviewStartedRef = useRef(false);
  const studioGuideStartedRef = useRef(false);
  const longSilenceStartedRef = useRef(false);
  const archiveGuideStartedRef = useRef(false);
  const archiveDialogueWalkRef = useRef(false);
  const [mode, setMode] = useState<Mode>('dialogue');
  const [dialogueKind, setDialogueKind] = useState<DialogueKind>('opening');
  const [dialogue, setDialogue] = useState<Line[]>([]);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [openingLineFade, setOpeningLineFade] = useState(false);
  const [progress, setProgress] = useState(0);
  const [investigated, setInvestigated] = useState<ClueId[]>([]);
  const [heardVignettes, setHeardVignettes] = useState<VignetteId[]>([]);
  const [keyboardClue, setKeyboardClue] = useState<ClueId | null>(null);
  const [hoverableClue, setHoverableClue] = useState<ClueId | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [linSceneOneX, setLinSceneOneX] = useState(LIN_OPENING_X);
  const [linWalking, setLinWalking] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [lineLeaving, setLineLeaving] = useState(false);
  const [lineWaiting, setLineWaiting] = useState(false);
  const [lineEntering, setLineEntering] = useState(false);
  const [lineEntered, setLineEntered] = useState(false);
  const [itemMemoryIndex, setItemMemoryIndex] = useState<number | null>(null);
  const [itemRevealExit, setItemRevealExit] = useState<'idle' | 'dialogueOut' | 'toBag'>('idle');
  const originalChaseDuration = Math.max(1600, Math.round((LIN_ORIGINAL_CHASE_END_X - LIN_OPENING_X) / Math.max(20, chaseSpeed) * 1000));
  const chaseDuration = Math.round(originalChaseDuration * LIN_CHASE_DISTANCE_RATIO);

  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;
    audio.volume = Math.min(1, Math.max(0, bgmVolume));
    audio.currentTime = 0;
    if (!musicEnabled) {
      audio.pause();
      return;
    }
    if (audio.readyState === 0) audio.load();
    void audio.play().catch((error) => console.warn('[BGM] Lin memory playback failed', error));
    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [bgmSrc, musicEnabled, bgmVolume]);

  modeRef.current = mode;
  progressRef.current = progress;
  investigatedRef.current = investigated;
  heardVignettesRef.current = heardVignettes;
  bagOpenRef.current = bagOpen;

  const setModeAndRef = (next: Mode) => { modeRef.current = next; setMode(next); };
  const startSequence = (kind: DialogueKind, lines: Line[], enterDelay = 0, enterImmediately = false) => {
    if (lineTimerRef.current !== null) {
      window.clearTimeout(lineTimerRef.current);
      lineTimerRef.current = null;
    }
    const shouldEnter = enterDelay > 0 || enterImmediately || Boolean(lines[0]?.openingFade);
    setTransitioning(shouldEnter);
    setLineLeaving(false);
    setLineWaiting(enterDelay > 0);
    setLineEntering(false);
    setLineEntered(false);
    direction.current = 0;
    setDialogueKind(kind);
    setDialogue(lines);
    setDialogueIndex(0);
    setModeAndRef('dialogue');
    const enter = () => {
      setLineWaiting(false);
      setLineEntering(true);
      lineTimerRef.current = window.setTimeout(() => {
        lineTimerRef.current = null;
        setLineEntering(false);
        setLineEntered(true);
        setTransitioning(false);
      }, 900);
    };
    if (enterDelay > 0) {
      lineTimerRef.current = window.setTimeout(enter, enterDelay);
    } else if (shouldEnter) {
      enter();
    }
  };

  useEffect(() => {
    if (!sceneRevealComplete || openingStartedRef.current) return;
    openingStartedRef.current = true;
    setOpeningLineFade(true);
    startSequence('opening', openingLines);
  }, [sceneRevealComplete]);

  useEffect(() => {
    if (mode !== 'dialogue' || dialogueKind !== 'sceneOneMurmur' || dialogueIndex !== 1 || linOpeningWalkStartedRef.current) return;
    linOpeningWalkStartedRef.current = true;
    setTransitioning(true);
    setLinSceneOneX(LIN_CHASE_END_X);
    setLinWalking(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setLinWalking(false);
      setTransitioning(false);
    }, chaseDuration);
  }, [chaseDuration, dialogueIndex, dialogueKind, mode]);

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

  const advanceDialogue = () => {
    if (transitioning) return;
    const showNextLine = () => {
      const nextIndex = dialogueIndex + 1;
      const nextLine = dialogue[nextIndex];
      setOpeningLineFade(false);
      setDialogueIndex(nextIndex);
      setLineLeaving(false);
      setLineEntering(false);
      setLineEntered(false);
      if (!nextLine?.openingFade) {
        setTransitioning(false);
        return;
      }
      setLineWaiting(false);
      setLineEntering(true);
      setTransitioning(true);
      if (lineTimerRef.current !== null) window.clearTimeout(lineTimerRef.current);
      lineTimerRef.current = window.setTimeout(() => {
        lineTimerRef.current = null;
        setLineEntering(false);
        setLineEntered(true);
        setTransitioning(false);
      }, 900);
    };
    const leaveWithFade = (finish: () => void) => {
      if (!dialogue[dialogueIndex]?.closingFade) {
        finish();
        return;
      }
      setLineLeaving(true);
      setTransitioning(true);
      if (lineTimerRef.current !== null) window.clearTimeout(lineTimerRef.current);
      lineTimerRef.current = window.setTimeout(() => {
        lineTimerRef.current = null;
        setLineLeaving(false);
        finish();
      }, 900);
    };
    const resumeWalk = () => {
      setTransitioning(false);
      setModeAndRef('walk');
    };
    if (dialogueIndex < dialogue.length - 1) {
      if (dialogue[dialogueIndex]?.closingFade) {
        leaveWithFade(showNextLine);
      } else {
        showNextLine();
      }
      return;
    }
    if (dialogueKind === 'opening') {
      setLineLeaving(true);
      setTransitioning(true);
      if (lineTimerRef.current !== null) window.clearTimeout(lineTimerRef.current);
      lineTimerRef.current = window.setTimeout(() => {
        lineTimerRef.current = null;
        setLineLeaving(false);
        setTransitioning(false);
        setModeAndRef('walk');
      }, 900);
    }
    else if (dialogueKind === 'sceneOneMurmur') {
      startSequence('sceneOneTalk', sceneOneTalk);
    } else if (dialogueKind === 'sceneOneTalk') {
      startSequence('photoAfterglow', photoAfterglowLines);
    } else if (dialogueKind === 'photoAfterglow') {
      setLineLeaving(true);
      setLineEntering(false);
      setLineEntered(false);
      setTransitioning(true);
      if (lineTimerRef.current !== null) window.clearTimeout(lineTimerRef.current);
      lineTimerRef.current = window.setTimeout(() => {
        lineTimerRef.current = null;
        direction.current = 0;
        setLineLeaving(false);
        setTransitioning(false);
        setModeAndRef('itemReveal');
      }, 900);
    } else if (dialogueKind === 'firstStreetGuide') {
      leaveWithFade(resumeWalk);
    } else if (dialogueKind === 'despairGuide') {
      leaveWithFade(resumeWalk);
    } else if (dialogueKind === 'sceneTwo') {
      leaveWithFade(() => {
        setProgress(2);
        resumeWalk();
      });
    } else if (dialogueKind === 'studioGuide') {
      leaveWithFade(resumeWalk);
    } else if (dialogueKind === 'longSilenceIntro') {
      leaveWithFade(() => {
        direction.current = 1;
        setModeAndRef('longSilenceWalkStop');
      });
    } else if (dialogueKind === 'longSilenceEdge') {
      leaveWithFade(() => {
        direction.current = 1;
        setModeAndRef('longSilenceWalkTrigger');
      });
    } else if (dialogueKind === 'laterLin') {
      leaveWithFade(() => {
        archiveGuideStartedRef.current = true;
        startSequence('archiveGuide', archiveGuideLines);
        archiveDialogueWalkRef.current = true;
        direction.current = 1;
        setTransitioning(true);
      });
    } else if (dialogueKind === 'archiveGuide') {
      setModeAndRef('walk');
    } else if (dialogueKind === 'vignette') {
      leaveWithFade(() => {
        if (heardVignettesRef.current[heardVignettesRef.current.length - 1] === 'searchFailed') {
          startSequence('despairGuide', despairGuideLines);
        } else {
          resumeWalk();
        }
      });
    }
    else if (dialogueKind === 'clue') {
      const allFound = (Object.keys(clueMeta) as ClueId[]).every((id) => investigatedRef.current.includes(id));
      if (allFound) startSequence('truth', truthLines);
      else setModeAndRef('walk');
    } else if (dialogueKind === 'truth') {
      setLineLeaving(true);
      setTransitioning(true);
      if (lineTimerRef.current !== null) window.clearTimeout(lineTimerRef.current);
      lineTimerRef.current = window.setTimeout(() => {
        lineTimerRef.current = null;
        // 保持对白完全透明，等全局黑幕覆盖后再卸载场景，避免末句回闪。
        onMemoryComplete();
      }, 900);
    }
  };
  advanceRef.current = advanceDialogue;

  const interact = (id: ClueId, source: 'keyboard' | 'pointer' = 'pointer') => {
    const inRange = source === 'keyboard' ? keyboardClueRef.current === id : hoverableClueRef.current === id;
    if (modeRef.current !== 'walk' || !inRange || investigatedRef.current.includes(id)) return;
    const nextInvestigated = [...investigatedRef.current, id];
    investigatedRef.current = nextInvestigated;
    setInvestigated(nextInvestigated);
    keyboardClueRef.current = null;
    hoverableClueRef.current = null;
    setKeyboardClue(null);
    setHoverableClue(null);
    startSequence('clue', clueLines[id]);
  };
  interactRef.current = interact;

  const finishPhotoReveal = () => {
    if (modeRef.current !== 'itemReveal') return;
    setItemRevealExit('idle');
    setProgress(1);
    setModeAndRef('walk');
  };
  const advancePhotoReveal = () => {
    if (modeRef.current !== 'itemReveal' || itemRevealExit !== 'idle') return;
    if (itemMemoryIndex === null) return;
    if (itemMemoryIndex < photoRevealContent.memory.length - 1) {
      setItemMemoryIndex(itemMemoryIndex + 1);
      return;
    }
    setItemRevealExit('dialogueOut');
    if (itemExitTimerRef.current !== null) window.clearTimeout(itemExitTimerRef.current);
    itemExitTimerRef.current = window.setTimeout(() => {
      setItemMemoryIndex(null);
      setItemRevealExit('toBag');
      itemExitTimerRef.current = window.setTimeout(() => {
        itemExitTimerRef.current = null;
        if (!investigatedRef.current.includes('photo')) {
          const nextInvestigated = [...investigatedRef.current, 'photo' as const];
          investigatedRef.current = nextInvestigated;
          setInvestigated(nextInvestigated);
        }
        finishPhotoReveal();
      }, 900);
    }, 900);
  };
  photoRevealAdvanceRef.current = advancePhotoReveal;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (bagOpenRef.current) return;
      const key = event.key.toLowerCase();
      if (key === 'a' || key === 'arrowleft') { if (modeRef.current === 'walk') { direction.current = -1; event.preventDefault(); } }
      else if (key === 'd' || key === 'arrowright') { if (modeRef.current === 'walk') { direction.current = 1; event.preventDefault(); } }
      else if (!event.repeat && key === 'f') {
        if (modeRef.current === 'dialogue') advanceRef.current();
        else if (modeRef.current === 'itemReveal') photoRevealAdvanceRef.current();
        else if (modeRef.current === 'walk' && keyboardClueRef.current) interactRef.current(keyboardClueRef.current, 'keyboard');
      } else if (!event.repeat && key === ' ') {
        if (modeRef.current === 'dialogue') advanceRef.current();
        else if (modeRef.current === 'itemReveal') photoRevealAdvanceRef.current();
      } else if (key === 'escape') onExit();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ((key === 'a' || key === 'arrowleft') && direction.current < 0) direction.current = 0;
      if ((key === 'd' || key === 'arrowright') && direction.current > 0) direction.current = 0;
    };
    const onBlur = () => { direction.current = 0; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    let frame = 0;
    let previousTime = 0;
    let wasWalking = false;
    const animate = (time: number) => {
      const elapsed = previousTime === 0 ? 0 : Math.min(48, time - previousTime);
      previousTime = time;
      const viewport = viewportRef.current;
      const world = worldRef.current;
      const player = playerRef.current;
      if (viewport && world && player) {
        if (bagOpenRef.current) direction.current = 0;
        let walking = false;
        if (archiveDialogueWalkRef.current) {
          direction.current = bagOpenRef.current ? 0 : 1;
          const previousX = playerX.current;
          playerX.current = Math.min(ARCHIVE_GUIDE_APPROACH_X, playerX.current + direction.current * PLAYER_WALK_SPEED * elapsed / 1000);
          walking = Math.abs(playerX.current - previousX) > 0.001;
          if (!bagOpenRef.current && playerX.current >= ARCHIVE_GUIDE_APPROACH_X) {
            archiveDialogueWalkRef.current = false;
            direction.current = 0;
            setTransitioning(false);
          }
        } else if (modeRef.current === 'walk') {
          const stageVignettes: VignetteId[] = progressRef.current === 1 ? ['searchFailed', 'mediaInvite'] : [];
          const nextVignette = stageVignettes.find((id) => !heardVignettesRef.current.includes(id));
          const limit = progressRef.current === 0
            ? SCENE_WIDTH - 70
            : progressRef.current === 1
              ? (nextVignette ? vignetteMeta[nextVignette].x + DIALOGUE_TRIGGER_DISTANCE : INTERVIEW_TRIGGER_X + DIALOGUE_TRIGGER_DISTANCE)
              : progressRef.current === 2
                ? (nextVignette ? vignetteMeta[nextVignette].x + DIALOGUE_TRIGGER_DISTANCE : MAP_WIDTH - 65)
                : MAP_WIDTH - 65;
          const previousX = playerX.current;
          playerX.current = Math.max(65, Math.min(limit, playerX.current + direction.current * PLAYER_WALK_SPEED * elapsed / 1000));
          walking = Math.abs(playerX.current - previousX) > 0.001;
          const withinDialogueDistance = (x: number) => Math.abs(playerX.current - x) <= DIALOGUE_TRIGGER_DISTANCE;
          if (!linSceneStartedRef.current && withinDialogueDistance(linSceneOneX)) {
            linSceneStartedRef.current = true;
            startSequence('sceneOneMurmur', sceneOneMurmur, 0, true);
          } else if (progressRef.current === 1 && !firstStreetGuideStartedRef.current && playerX.current >= SECOND_STREET_BENCH_APPROACH_X) {
            firstStreetGuideStartedRef.current = true;
            direction.current = 0;
            setModeAndRef('benchWait');
            if (benchWaitTimerRef.current !== null) window.clearTimeout(benchWaitTimerRef.current);
            benchWaitTimerRef.current = window.setTimeout(() => {
              benchWaitTimerRef.current = null;
              if (modeRef.current !== 'benchWait') return;
              direction.current = 1;
              setModeAndRef('benchAutoWalk');
            }, 1000);
          } else if (progressRef.current === 1 && !nextVignette && !studioGuideStartedRef.current && playerX.current >= STUDIO_GUIDE_APPROACH_X) {
            studioGuideStartedRef.current = true;
            direction.current = 0;
            setModeAndRef('studioGuideStop');
            if (studioGuideTimerRef.current !== null) window.clearTimeout(studioGuideTimerRef.current);
            studioGuideTimerRef.current = window.setTimeout(() => {
              studioGuideTimerRef.current = null;
              if (modeRef.current !== 'studioGuideStop') return;
              direction.current = 1;
              setModeAndRef('studioGuideWalk');
            }, STUDIO_GUIDE_STOP_MS);
          } else if (progressRef.current === 2 && !longSilenceStartedRef.current && playerX.current >= LONG_SILENCE_INTRO_X) {
            longSilenceStartedRef.current = true;
            direction.current = 0;
            startSequence('longSilenceIntro', longSilenceIntroLines);
          } else if (progressRef.current === 2 && !nextVignette && !archiveGuideStartedRef.current && playerX.current >= ARCHIVE_GUIDE_APPROACH_X) {
            archiveGuideStartedRef.current = true;
            direction.current = 0;
            setModeAndRef('archiveGuideStop');
            if (archiveGuideTimerRef.current !== null) window.clearTimeout(archiveGuideTimerRef.current);
            archiveGuideTimerRef.current = window.setTimeout(() => {
              archiveGuideTimerRef.current = null;
              if (modeRef.current !== 'archiveGuideStop') return;
              startSequence('archiveGuide', archiveGuideLines);
            }, ARCHIVE_GUIDE_PAUSE_MS);
          } else if (nextVignette && withinDialogueDistance(vignetteMeta[nextVignette].x)) {
            const nextHeard = [...heardVignettesRef.current, nextVignette];
            heardVignettesRef.current = nextHeard;
            setHeardVignettes(nextHeard);
            startSequence('vignette', vignetteMeta[nextVignette].lines);
          } else if (progressRef.current === 1 && !nextVignette && !interviewStartedRef.current && withinDialogueDistance(INTERVIEW_TRIGGER_X)) {
            interviewStartedRef.current = true;
            startSequence('sceneTwo', sceneTwoLines);
          }
          const clueDistances = progressRef.current === 2 && !nextVignette
            ? (Object.keys(clueMeta) as ClueId[])
              .filter((id) => !investigatedRef.current.includes(id))
              .map((id) => ({ id, distance: Math.abs(playerX.current - clueMeta[id].x) }))
              .sort((left, right) => left.distance - right.distance)
            : [];
          const nextKeyboardClue = clueDistances.find((entry) => entry.distance <= CLUE_KEY_INTERACT_DISTANCE)?.id ?? null;
          const nextHoverableClue = clueDistances.find((entry) => entry.distance <= DIALOGUE_TRIGGER_DISTANCE)?.id ?? null;
          if (keyboardClueRef.current !== nextKeyboardClue) {
            keyboardClueRef.current = nextKeyboardClue;
            setKeyboardClue(nextKeyboardClue);
          }
          if (hoverableClueRef.current !== nextHoverableClue) {
            hoverableClueRef.current = nextHoverableClue;
            setHoverableClue(nextHoverableClue);
          }
        } else if (modeRef.current === 'benchAutoWalk') {
          direction.current = 1;
          const previousX = playerX.current;
          playerX.current = Math.min(SECOND_STREET_BENCH_X, playerX.current + PLAYER_WALK_SPEED * elapsed / 1000);
          walking = Math.abs(playerX.current - previousX) > 0.001;
          if (playerX.current >= SECOND_STREET_BENCH_X) {
            direction.current = 0;
            startSequence('firstStreetGuide', firstStreetGuideLines);
          }
        } else if (modeRef.current === 'studioGuideWalk') {
          direction.current = bagOpenRef.current ? 0 : 1;
          const previousX = playerX.current;
          playerX.current = Math.min(STUDIO_GUIDE_X, playerX.current + direction.current * PLAYER_WALK_SPEED * elapsed / 1000);
          walking = Math.abs(playerX.current - previousX) > 0.001;
          if (playerX.current >= STUDIO_GUIDE_X) {
            direction.current = 0;
            setModeAndRef('studioGuidePause');
            if (studioGuideTimerRef.current !== null) window.clearTimeout(studioGuideTimerRef.current);
            studioGuideTimerRef.current = window.setTimeout(() => {
              studioGuideTimerRef.current = null;
              if (modeRef.current !== 'studioGuidePause') return;
              startSequence('studioGuide', studioGuideLines);
            }, STUDIO_GUIDE_PAUSE_MS);
          }
        } else if (modeRef.current === 'longSilenceWalkStop' || modeRef.current === 'longSilenceWalkTrigger') {
          const targetX = modeRef.current === 'longSilenceWalkStop' ? LONG_SILENCE_STOP_X : LATER_LIN_TRIGGER_X;
          direction.current = bagOpenRef.current ? 0 : 1;
          const previousX = playerX.current;
          playerX.current = Math.min(targetX, playerX.current + direction.current * PLAYER_WALK_SPEED * elapsed / 1000);
          walking = Math.abs(playerX.current - previousX) > 0.001;
          if (playerX.current >= targetX) {
            direction.current = 0;
            if (modeRef.current === 'longSilenceWalkStop') {
              startSequence('longSilenceEdge', longSilenceEdgeLines);
            } else {
              startSequence('laterLin', laterLinLines);
            }
          }
        } else {
          direction.current = 0;
          if (keyboardClueRef.current !== null || hoverableClueRef.current !== null) {
            keyboardClueRef.current = null;
            hoverableClueRef.current = null;
            setKeyboardClue(null);
            setHoverableClue(null);
          }
        }
        if (walking !== wasWalking) {
          wasWalking = walking;
          setMengpoWalking('lin-memory', walking);
        }
        const scale = viewport.clientWidth / VIEW_WIDTH;
        const cameraX = Math.max(0, Math.min(MAP_WIDTH - VIEW_WIDTH, playerX.current - VIEW_WIDTH * 0.39));
        player.style.left = `${playerX.current}px`;
        player.style.transform = `translateX(-50%) scaleX(${direction.current < 0 ? -1 : 1})`;
        player.classList.toggle('walking', walking);
        world.style.transform = `scale(${scale}) translate3d(${-cameraX}px,0,0)`;
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (lineTimerRef.current !== null) window.clearTimeout(lineTimerRef.current);
      if (itemExitTimerRef.current !== null) window.clearTimeout(itemExitTimerRef.current);
      if (benchWaitTimerRef.current !== null) window.clearTimeout(benchWaitTimerRef.current);
      if (studioGuideTimerRef.current !== null) window.clearTimeout(studioGuideTimerRef.current);
      if (archiveGuideTimerRef.current !== null) window.clearTimeout(archiveGuideTimerRef.current);
      stopMengpoWalking('lin-memory');
    };
  }, [onExit]);

  const activeLine = dialogue[dialogueIndex];
  const activeVignette = dialogueKind === 'vignette' ? heardVignettes[heardVignettes.length - 1] : undefined;
  const npcPortrait = activeLine?.speaker === 'neighbor'
    ? 'neighbor'
    : activeLine?.speaker === 'passerby'
      ? 'passerby'
      : activeLine?.speaker === 'host' || activeLine?.speaker === 'staff' ? activeLine.speaker : undefined;
  const flipNpcPortrait = activeLine?.speaker === 'neighbor' || activeLine?.speaker === 'passerby' || (activeLine?.speaker === 'staff' && activeVignette === 'donation');
  const progressTitle = progress === 0 ? '记忆片段一 · 寻找刚刚开始' : progress === 1 ? '记忆片段二 · 镜头前的林秀' : '记忆片段三 · 没有拆开的线索';
  const itemMemoryLine = mode === 'itemReveal' && itemRevealExit !== 'toBag' && itemMemoryIndex !== null
    ? photoRevealContent.memory[itemMemoryIndex]
    : null;
  const clueBagItems = (Object.keys(clueMeta) as ClueId[])
    .filter((id) => investigated.includes(id))
    .map((id) => ({
      id,
      title: clueBagDetails[id]?.title ?? clueMeta[id].label,
      description: clueBagDetails[id]?.description,
      note: clueBagDetails[id]?.note,
    }));
  return <section className="lin-memory-demo">
    <audio ref={bgmRef} src={bgmSrc} loop preload="auto" autoPlay={musicEnabled} hidden/>
    <div className="lin-memory-viewport" ref={viewportRef} aria-label="林秀的连续记忆地图">
      <>
      <div className="lin-memory-world" ref={worldRef} style={{ width: MAP_WIDTH }}>
        <div className="lin-memory-zone lin-zone-street" style={{ left: 0, width: ZONE_WIDTH }}>
          <div className="memory-ground"/>
          <BlockActor name="记忆中的林秀" role="lin" left={linSceneOneX} walking={linWalking} transitionDuration={chaseDuration}/><BlockActor name="路人" role="passerby" left={PASSERBY_OPENING_X} flip/>
        </div>
        <div className="lin-street-road-art" style={{ left: SCENE_WIDTH - 180, width: ROAD_WIDTH + 180 }} aria-hidden="true"/>
        <div className="lin-memory-fragment-road road-one" style={{ left: SCENE_WIDTH, width: ROAD_WIDTH }} aria-label="连接记忆片段的碎忆长路">
          <BlockActor name="林秀 · 寻人无果" role="lin" left={250}/><BlockActor name="邻居" role="neighbor" left={350} flip/>
          <BlockActor name="林秀 · 接到邀请" role="lin" left={740}/><BlockActor name="节目工作人员" role="staff" left={850}/>
        </div>
        <div className="lin-memory-zone lin-zone-studio" style={{ left: SCENE_TWO_START, width: ZONE_WIDTH }}>
          <div className="memory-ground"/>
          <BlockActor name="林秀" role="lin" left={570}/><BlockActor name="主持人" role="host" left={750}/>
        </div>
        <div className="lin-memory-fragment-road road-two" style={{ left: SCENE_TWO_START + SCENE_WIDTH, width: ROAD_WIDTH }} aria-label="连接记忆片段的碎忆长路">
          <div className="memory-ground"/>
          <BlockActor name="林秀 · 旅馆" role="lin" left={ROAD_TWO_LIN_LOCAL_X} flip/>
        </div>
        <div className="lin-memory-zone lin-zone-office" style={{ left: SCENE_THREE_START, width: ZONE_WIDTH }}>
          <div className="memory-ground"/>
          {(Object.entries(clueMeta) as Array<[ClueId, Clue]>).map(([id, clue]) => <button key={id} className={`lin-clue lin-clue-${clue.kind} ${keyboardClue === id ? 'clue-keyboard-nearby' : ''} ${hoverableClue === id ? 'clue-hover-range' : ''} ${investigated.includes(id) ? 'clue-done' : ''}`} style={{ left: clue.x - SCENE_THREE_START }} disabled={investigated.includes(id)} onClick={() => interactRef.current(id, 'pointer')} aria-label={`调查${clue.label}`}>
            <img src={asset(`./lin-memory/archive-${id}.png`)} alt="" draggable={false}/>
            <i>{investigated.includes(id) ? '✓' : '?'}</i><b>{clue.label}</b>
          </button>)}
        </div>
        <div className="lin-player" ref={playerRef} aria-label={t("小孟婆")}><i className="lin-mengpo-sprite"/></div>
        {([
          ['studio', SCENE_TWO_START],
          ['fragment', SCENE_TWO_START + SCENE_WIDTH],
          ['archive', SCENE_THREE_START],
        ] as const).map(([scene, boundary]) => (
          <div className={`lin-scene-fade lin-scene-fade-${scene}`} key={scene} style={{ left: boundary - 180 }} aria-hidden="true"/>
        ))}
      </div>
      </>
    </div>
    <>
    <ClueBagButton
      open={bagOpen}
      onOpenChange={setBagOpen}
      items={clueBagItems}
      variant="memory-glass"
      memorySlots={[
        { id: 'photo', title: '女儿旧照片', image: './lin-memory/archive-photo.png', shard: './ui/glass-shards/lin-photo.png', mask: './ui/glass-shards/lin-photo-mask.png', placement: 'photo' },
        { id: 'poster', title: '寻亲节目海报', image: './lin-memory/archive-poster.png', shard: './ui/glass-shards/lin-poster.png', mask: './ui/glass-shards/lin-poster-mask.png', placement: 'poster' },
        { id: 'files', title: '积压的寻亲资料', image: './lin-memory/archive-files.png', shard: './ui/glass-shards/lin-files.png', mask: './ui/glass-shards/lin-files-mask.png', placement: 'files' },
      ]}
    />
    <TaskGuide variant="chapter-one" ready={mode === 'walk'} eyebrow="记忆追踪" title={progressTitle} description={progress === 0 ? '靠近记忆中的林秀后会自动触发交谈。' : progress === 1 ? '沿碎片路前行，靠近人物后会自动回看相应片段。' : '贴近旧物时物品会发光，可按 F 调查；在对话触发距离内，将鼠标悬停在旧物上也会发光并可点击。'} items={[
      { id: 'lin', label: '初见林秀', complete: progress >= 1, detail: progress >= 1 ? '已回看' : '待交谈' },
      { id: 'journey', label: '寻亲经历', complete: progress >= 2, detail: progress >= 2 ? '已回看' : '待前行' },
      { id: 'clues', label: '旧物线索', complete: investigated.length === Object.keys(clueMeta).length, detail: `${investigated.length} / ${Object.keys(clueMeta).length}` },
    ]}/>
    </>
    {mode === 'dialogue' && activeLine && <>
      <DialogueAdvanceLayer onAdvance={advanceDialogue} locked={transitioning || lineWaiting || lineLeaving || lineEntering} hint={transitioning || lineWaiting || lineLeaving || lineEntering ? '' : '点击继续'}/>
      <div className={`vn-dialogue voice-${activeLine.speaker}${activeLine.speaker === 'narrator' ? ' is-narrator' : ''}${openingLineFade && dialogueKind === 'opening' && dialogueIndex === 0 ? ' is-opening-line' : ''}${lineWaiting ? ' is-line-waiting' : ''}${lineLeaving ? ' is-line-leaving' : ''}${lineEntering ? ' is-line-entering' : ''}${lineEntered ? ' is-line-entered' : ''}`}>
        {cast[activeLine.speaker].portrait
          ? <img className="vn-bust" src={asset(`./art-test/${cast[activeLine.speaker].portrait}-portrait.png`)} alt="" draggable={false}/>
          : npcPortrait && <img className={`vn-bust${flipNpcPortrait ? ' lin-sprite-flipped' : ''}`} src={asset(`./lin-memory/${npcPortrait}-portrait.png`)} alt="" draggable={false}/>}
        <div className="vn-box"><div className="vn-nameplate"><span className="eyebrow">{t('林秀的过往')}</span><strong>{t(activeLine.name ?? cast[activeLine.speaker].name)}</strong><small>{t(activeLine.role ?? cast[activeLine.speaker].role)}</small></div><p className="vn-text">{t(activeLine.text)}</p></div>
      </div>
    </>}
    {mode === 'itemReveal' && <section className={`lin-item-reveal${itemRevealExit === 'toBag' ? ' is-to-bag' : ''}`} aria-label={t(photoRevealContent.title)}>
      <article className="lin-item-reveal-card">
        <header className="lin-item-reveal-item">
          <div className="lin-item-reveal-visual"><img src={asset('./lin-memory/archive-photo.png')} alt={t(photoRevealContent.title)} draggable={false}/></div>
          <h2>{t(photoRevealContent.title)}</h2>
        </header>
      </article>
    </section>}
    {itemMemoryLine && <>
      <DialogueAdvanceLayer onAdvance={advancePhotoReveal} locked={itemRevealExit !== 'idle'} hint={itemRevealExit === 'idle' ? '点击继续' : ''}/>
      <div key={`photo-memory-${itemMemoryIndex}`} className={`vn-dialogue lin-item-memory-dialogue voice-${itemMemoryLine.narrator ? 'narrator is-narrator' : 'lin'}${itemMemoryIndex === 0 ? ' is-opening-line' : ''}${itemRevealExit === 'dialogueOut' ? ' is-memory-leaving' : ''}`}>
        {!itemMemoryLine.narrator && <img className="vn-bust" src={asset('./art-test/lin-portrait.png')} alt="" draggable={false}/>}
        <div className="vn-box">
          <div className="vn-nameplate"><span className="eyebrow">{t('林秀的过往')}</span><strong>{t(itemMemoryLine.speaker)}</strong></div>
          <p className="vn-text">{t(itemMemoryLine.text)}</p>
        </div>
      </div>
    </>}
  </section>;
}

function BlockActor({ name, role, left, walking = false, transitionDuration, flip = false }: { name: string; role: 'lin' | 'passerby' | 'neighbor' | 'staff' | 'host'; left: number; walking?: boolean; transitionDuration?: number; flip?: boolean }) {
  return <div className={`memory-actor actor-${role} ${walking ? 'actor-walking' : ''}`} style={{ left, transitionDuration: transitionDuration === undefined ? undefined : `${transitionDuration}ms`, transitionTimingFunction: transitionDuration === undefined ? undefined : 'linear' }} aria-label={name}>
    {role === 'lin' && walking
      ? <span className="lin-memory-sprite lin-memory-walk-sprite" aria-hidden="true"/>
      : <img className={`lin-memory-sprite${flip ? ' lin-sprite-flipped' : ''}`} src={asset(`./lin-memory/${role === 'lin' ? 'lin-side' : role}-standing.png`)} alt="" draggable={false}/>}
  </div>;
}
