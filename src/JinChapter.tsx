import { useUiText } from "./language";
import { asset } from './assetUrls';
import { useEffect, useRef, useState } from 'react';
import DialogueAdvanceLayer from './components/DialogueAdvanceLayer';
import TaskGuide from './components/TaskGuide';
import './jin.css';

type SceneId = 'home' | 'cave';
type Speaker = 'mengpo' | 'jin' | 'evil' | 'narrator';
type Line = { speaker: Speaker; text: string };
type Clue = { id: string; name: string; description: string };
type Prop = { id: string; label: string; kind: string; x: number; y: number; clue?: Clue; lines: Line[] };
type Tile = { x: number; y: number };
const GRID_COLUMNS = 20;
const GRID_ROWS = 12;
const WALK_BOUNDS = { minX: 1, maxX: 18, minY: 3, maxY: 11 };
const LIN_MEMORY_VIEW_WIDTH = 1280;
const LIN_MEMORY_PLAYER_SPEED = 225;
const WALK_SPEED = GRID_COLUMNS * LIN_MEMORY_PLAYER_SPEED / LIN_MEMORY_VIEW_WIDTH;
const JIN_CAVE_WALK_DURATION = Math.round(Math.hypot(1, 1) / WALK_SPEED * 1000);
const PROP_BLOCK_DISTANCE = .62;
const INTERACT_DISTANCE = 1.1;
type Facing = 'left' | 'right' | 'up' | 'down';
const art = './chapter-three';
const propArt: Record<string, string> = {
  stove: 'room/cold-stove-and-rice-jar',
  ledger: 'room/debt-ledger',
  book: 'room/book-stand-arrangement',
  altar: 'cave/altar-coin',
  register: 'cave/offering-register',
  gate: 'room/right-door',
};
const roomArt = [
  { name: 'window-curtains', x: 3, y: 4, width: 23 },
  { name: 'book-cabinet', x: 30, y: 6, width: 24 },
  { name: 'coin-wall-banner', x: 56, y: 8, width: 4 },
  { name: 'bed', x: 73, y: 7, width: 20 },
  { name: 'sideboard', x: 3, y: 24, width: 14 },
  { name: 'small-potted-plant', x: 65, y: 17, width: 4 },
  { name: 'rug-bed', x: 76, y: 31, width: 15 },
  { name: 'window-light', x: 76, y: 62, width: 22 },
  { name: 'rug-main', x: 31, y: 78, width: 36 },
  { name: 'main-desk', x: 38, y: 88, width: 23 },
  { name: 'table-lamp', x: 56, y: 80, width: 4 },
  { name: 'loose-pages', x: 41, y: 89, width: 5 },
  { name: 'abacus', x: 48, y: 89, width: 5 },
  { name: 'low-bench', x: 71, y: 92, width: 14 },
  { name: 'coin-chest-arrangement', x: 2, y: 83, width: 14 },
  { name: 'tall-potted-plant', x: 1, y: 61, width: 6 },
  { name: 'folding-screen', x: 94, y: 12, width: 6 },
  { name: 'vines-top-left', x: 0, y: 0, width: 26 },
  { name: 'vines-top-right', x: 80, y: 0, width: 20 },
  { name: 'foreground-coins-left', x: 0, y: 88, width: 9 },
  { name: 'foreground-coins-right', x: 91, y: 88, width: 9 },
];

const cast: Record<Speaker, { name: string; role: string; portrait?: string }> = {
  mengpo: { name: '小孟婆', role: '新任引渡人', portrait: 'mengpo' },
  jin: { name: '金万山', role: '记忆中的商人', portrait: 'jin' },
  evil: { name: '邪神', role: '契约之主', portrait: 'evil' },
  narrator: { name: '旁白', role: '' },
};

const arrivalLines: Line[] = [
  { speaker: 'mengpo', text: '这里就是金万山年轻的时候住的地方吗？' },
  { speaker: 'mengpo', text: '奇怪，屋子明明很宽敞，房间里却几乎没有家具。' },
  { speaker: 'mengpo', text: '都入夜了，这么黑却连一根蜡烛都没点。' },
  { speaker: 'jin', text: '去死，让我活不了的都去死！' },
  { speaker: 'narrator', text: '金万山本就陈旧的衣衫破布条一样挂在身上，额角被钝器击伤的地方还在汩汩流血。' },
  { speaker: 'narrator', text: '他手中死死抓着一本书向后山踉跄地走，口中边咒骂边笑，却已经泪流满面。' },
];
const caveArrivalLines: Line[] = [
  { speaker: 'narrator', text: '孟婆推开那扇看不清材质的门，某种东西，像是风，又或许是时间，从她身旁溜走。' },
];
const truthLines: Line[] = [
  { speaker: 'narrator', text: '金万山年轻时经营不当，导致欠下当地土财主的高利贷，财主见他始终不肯变卖房产还债，就动了逼死他抵押房产的念头。' },
  { speaker: 'narrator', text: '金万山被逼至极点，于是动用了自己早年偶然得到的邪术，将财主献祭，换取了大量财富。' },
  { speaker: 'narrator', text: '然而邪术诡谲，他的灵魂被邪神刻下印记，如果不继续提供活人祭品，自己将性命不保。' },
  { speaker: 'narrator', text: '为了苟活，他后来又献祭了许多人命。直到自身寿数走到尽头，金万山只来得及将自己的财富与秘密悉数藏起，就一命呜呼。' },
  { speaker: 'narrator', text: '他执意保留前世记忆，不只是为了自己的巨量财富，更是为了继续与邪神的交易，避免自身遭到厄运的反噬。' },
  { speaker: 'mengpo', text: '看来这就是金万山所隐藏的最大秘密，那么顾沉......' },
];

const props: Record<'home' | 'cave', Prop[]> = {
  home: [
    { id: 'cold-stove', label: '冷灶台', kind: 'stove', x: 4, y: 7, clue: { id: 'hunger', name: '冷灶台', description: '冷透的灶台，暗示着主人生活的困窘。' }, lines: [
      { speaker: 'mengpo', text: '看起来已经很久没有开火了。' },
      { speaker: 'jin', text: '好饿......' },
      { speaker: 'narrator', text: '他捂着肚子，难受得直不起腰，却又强撑着往外走。' },
      { speaker: 'jin', text: '不行，我必须去上工，否则这个月还不上欠款，只会饿更多的肚子......' },
    ] },
    { id: 'debt-ledger', label: '欠账簿', kind: 'ledger', x: 9, y: 4, clue: { id: 'debts', name: '欠账簿', description: '记载着金万山每月所需还债数目的账册。' }, lines: [
      { speaker: 'mengpo', text: '根据账簿来看，金万山应当欠了一位王姓财主一笔不小的钱款。' },
      { speaker: 'jin', text: '（跪在地上哀求）求您再宽限几天吧，我后天就领工钱了，到时候就可以还上这个月的债务......' },
      { speaker: 'narrator', text: '那财主却不领情，在他家里打量着，话里话外暗示他用房产抵押。' },
      { speaker: 'jin', text: '（白了脸色）可我去哪儿住呢......' },
    ] },
    { id: 'old-book', label: '古书', kind: 'book', x: 14, y: 6, clue: { id: 'book', name: '邪术古书', description: '一本记载着人祭邪术的古书，似乎有将人命转化为财宝的能力。' }, lines: [
      { speaker: 'mengpo', text: '这是......记载人祭邪术的书？' },
      { speaker: 'jin', text: '邪神大人在上，这是我为您带来的祭品。' },
      { speaker: 'narrator', text: '金万山将一张写着财主八字的纸条在祭坛上烧了，很快，一股不详的黑气升起。' },
      { speaker: 'evil', text: '我收到了你的祭品，你的愿望将会满足。' },
      { speaker: 'narrator', text: '金万山脸上的血与泪混在一起，疲惫地跪倒在地。' },
    ] },
  ],
  cave: [
    { id: 'altar', label: '祭坛铜钱', kind: 'altar', x: 10, y: 5, clue: { id: 'coin', name: '祭祀铜钱', description: '金万山试图用来替代人命的献祭品，似乎并未发挥效用。' }, lines: [
      { speaker: 'mengpo', text: '这铜钱上有某种法力，看起来应当是人祭的替代品。' },
      { speaker: 'evil', text: '不够......不够......再带不来令我满意的祭品，就用你自己的命来填补吧。' },
      { speaker: 'narrator', text: '金万山的嘴张了张，却惨白着脸说不出话来，他耸起的肩膀垮了下去，似乎是向命运低头了。' },
      { speaker: 'narrator', text: '不久后，村子里开始不断有人离奇死亡。' },
    ] },
    { id: 'name-register', label: '献祭名册', kind: 'register', x: 15, y: 7, clue: { id: 'register', name: '献祭名册', description: '记载着大量相同仪式的册子，每一场都关涉到一条人命。' }, lines: [
      { speaker: 'mengpo', text: '（翻了翻）这里面是数十场人祭的记录。' },
      { speaker: 'narrator', text: '金万山重病在床，神情却难得没了这数十年来的紧绷，反而有些安详。' },
      { speaker: 'jin', text: '你要我的命，就取走吧，反正我也没几天好活了。' },
      { speaker: 'evil', text: '你以为这样，就可以摆脱我了吗？你的灵魂早已被刻上印记，只要还会转世投胎，就必须供奉我。否则，等待你的，只有每一生的厄运！' },
      { speaker: 'narrator', text: '金万山面露绝望。当夜，他提起最后一口气，将那些他不忍心烧掉的、用人命换来的财宝，埋进了后山。' },
      { speaker: 'narrator', text: '若是有人为了财宝拿到了这本书就好了，他这样想着。' },
      { speaker: 'narrator', text: '那样的话，不幸的就不只他一人了。' },
    ] },
  ],
};
const clueById: Record<string, Clue> = Object.fromEntries(Object.values(props).flatMap((scene) => scene.flatMap((prop) => prop.clue ? [[prop.clue.id, prop.clue]] : [])));

export default function JinChapter({
  onExit,
  onMemoryComplete,
  homeMusicSrc,
  caveMusicSrc,
  musicEnabled = true,
  bgmVolume = .45,
  sceneRevealComplete = true,
}: {
  onExit: () => void;
  onMemoryComplete: () => void;
  homeMusicSrc: string;
  caveMusicSrc: string;
  musicEnabled?: boolean;
  bgmVolume?: number;
  sceneRevealComplete?: boolean;
}) {
  const t = useUiText();
  const [scene, setScene] = useState<SceneId>('home');
  const [facing, setFacing] = useState<Facing>('left');
  const [walkFrame, setWalkFrame] = useState<number | null>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<Tile>({ x: 16, y: 8 });
  const pressedKeys = useRef(new Set<string>());
  const [jinPosition, setJinPosition] = useState<Tile>({ x: 17, y: 7 });
  const [jinVisible, setJinVisible] = useState(true);
  const [introActive, setIntroActive] = useState(true);
  const introStarted = useRef(false);
  const [openingLineFade, setOpeningLineFade] = useState(false);
  const [inventory, setInventory] = useState<string[]>([]);
  const [examined, setExamined] = useState<string[]>([]);
  const [dialogue, setDialogue] = useState<Line[] | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [summaryPause, setSummaryPause] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [homeTaskPending, setHomeTaskPending] = useState(false);
  const [homeCleared, setHomeCleared] = useState(false);
  const [homeTaskMessageVisible, setHomeTaskMessageVisible] = useState(false);
  const [sceneTransition, setSceneTransition] = useState<'idle' | 'ui-out' | 'out' | 'in'>('idle');
  const [caveTaskUiVisible, setCaveTaskUiVisible] = useState(false);
  const [nearProp, setNearProp] = useState<Prop | null>(null);
  const finishAction = useRef<(() => void) | null>(null);
  const nearby = useRef<Prop | null>(null);
  const locked = useRef(true);
  const actionRef = useRef({ inspect: (_prop: Prop) => {}, advance: () => {}, toggleInventory: () => {}, exit: () => {} });
  const dialogueRef = useRef(dialogue);
  const memoryBgmRef = useRef<HTMLAudioElement | null>(null);
  const currentProps = props[scene];
  const sceneRef = useRef(scene);
  const sceneTransitionRef = useRef(sceneTransition);
  const currentPropsRef = useRef(currentProps);
  const facingRef = useRef(facing);
  const completed = examined.filter((id) => currentProps.some((prop) => prop.id === id)).length;
  const sceneDone = completed === currentProps.length;
  const gateOpen = scene === 'home' && sceneDone && homeTaskMessageVisible;
  const clearedHome = scene === 'home' && homeCleared;
  const exitProp: Prop | null = scene === 'home' ? { id: 'home-exit', label: '页门', kind: 'gate', x: 18, y: 8, lines: [] } : null;
  const gateOpenRef = useRef(gateOpen);
  const exitPropRef = useRef(exitProp);

  locked.current = Boolean(introActive || dialogue || summaryPause || inventoryOpen || sceneTransition !== 'idle');
  dialogueRef.current = dialogue;
  sceneRef.current = scene;
  sceneTransitionRef.current = sceneTransition;
  currentPropsRef.current = currentProps;
  facingRef.current = facing;
  gateOpenRef.current = gateOpen;
  exitPropRef.current = exitProp;

  const memoryMusicSrc = scene === 'home' ? homeMusicSrc : scene === 'cave' ? caveMusicSrc : null;

  const showDialogue = (lines: Line[], after?: () => void) => {
    finishAction.current = after ?? null;
    setDialogue(lines);
    setDialogueIndex(0);
  };

  const advanceDialogue = () => {
    if (!dialogueRef.current) return;
    if (dialogueRef.current === truthLines && dialogueIndex === 0) {
      setOpeningLineFade(false);
      setDialogue(null);
      setSummaryPause(true);
      return;
    }
    if (dialogueIndex < dialogueRef.current.length - 1) {
      setOpeningLineFade(false);
      setDialogueIndex((index) => index + 1);
    }
    else {
      setOpeningLineFade(false);
      setDialogue(null);
      const after = finishAction.current;
      finishAction.current = null;
      after?.();
    }
  };

  const inspect = (prop: Prop) => {
    if (locked.current || sceneTransitionRef.current !== 'idle') return;
    if (prop.id === 'home-exit') {
      if (!gateOpen) return;
      sceneTransitionRef.current = 'ui-out';
      setSceneTransition('ui-out');
      pressedKeys.current.clear();
      return;
    }
    const isFirstLook = !examined.includes(prop.id);
    if (isFirstLook) {
      setExamined((old) => [...old, prop.id]);
      if (prop.clue) setInventory((old) => old.includes(prop.clue!.id) ? old : [...old, prop.clue!.id]);
    }
    const allHomeCluesSeen = scene === 'home' && props.home.every((entry) => examined.includes(entry.id) || entry.id === prop.id);
    const allCaveCluesSeen = scene === 'cave' && props.cave.every((entry) => examined.includes(entry.id) || entry.id === prop.id);
    showDialogue(isFirstLook ? prop.lines : [{ speaker: 'mengpo', text: `${prop.label}。${prop.clue ? '线索已经收进背包。' : ''}` }], () => {
      if (allHomeCluesSeen) {
        setHomeTaskPending(true);
      } else if (allCaveCluesSeen && isFirstLook) {
        showDialogue(truthLines, onMemoryComplete);
      }
    });
  };

  const advanceSceneTransition = () => {
    if (sceneTransition === 'out') {
      nearby.current = null;
      setNearProp(null);
      sceneRef.current = 'cave';
      currentPropsRef.current = props.cave;
      gateOpenRef.current = false;
      exitPropRef.current = null;
      setScene('cave');
      setCaveTaskUiVisible(false);
      positionRef.current = { x: 2, y: 8 };
      sceneTransitionRef.current = 'in';
      setSceneTransition('in');
    } else if (sceneTransition === 'in') {
      sceneTransitionRef.current = 'idle';
      setSceneTransition('idle');
      setOpeningLineFade(true);
      showDialogue(caveArrivalLines, () => setCaveTaskUiVisible(true));
    }
  };

  const toggleInventory = () => { if (!dialogueRef.current) setInventoryOpen((open) => !open); };
  actionRef.current = { inspect, advance: advanceDialogue, toggleInventory, exit: onExit };

  useEffect(() => {
    if (!sceneRevealComplete || introStarted.current) return;
    introStarted.current = true;
    setOpeningLineFade(true);
    showDialogue(arrivalLines, () => {
      setJinPosition({ x: 18, y: 8 });
      window.setTimeout(() => setJinVisible(false), JIN_CAVE_WALK_DURATION);
      window.setTimeout(() => setIntroActive(false), JIN_CAVE_WALK_DURATION + 80);
    });
  }, [sceneRevealComplete]);

  useEffect(() => {
    if (!homeTaskPending) return;
    const timer = window.setTimeout(() => setHomeCleared(true), 1000);
    return () => window.clearTimeout(timer);
  }, [homeTaskPending]);

  useEffect(() => {
    if (!summaryPause) return;
    const timer = window.setTimeout(() => {
      setSummaryPause(false);
      setDialogue(truthLines);
      setDialogueIndex(1);
      setOpeningLineFade(true);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [summaryPause]);

  useEffect(() => {
    if (!homeCleared) return;
    const timer = window.setTimeout(() => setHomeTaskMessageVisible(true), 900);
    return () => window.clearTimeout(timer);
  }, [homeCleared]);

  useEffect(() => {
    if (sceneTransition !== 'ui-out') return;
    const timer = window.setTimeout(() => {
      sceneTransitionRef.current = 'out';
      setSceneTransition('out');
    }, 900);
    return () => window.clearTimeout(timer);
  }, [sceneTransition]);

  useEffect(() => {
    const audio = memoryBgmRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    if (!memoryMusicSrc || !musicEnabled) return;

    audio.src = memoryMusicSrc;
    audio.volume = Math.min(1, Math.max(0, bgmVolume));
    audio.load();
    const start = () => {
      audio.play().catch((error) => console.warn('[Jin memory BGM] playback failed', error));
    };
    start();
    window.addEventListener('pointerdown', start, { once: true });
    return () => {
      window.removeEventListener('pointerdown', start);
      audio.pause();
    };
  }, [bgmVolume, memoryMusicSrc, musicEnabled]);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const moveKeys = new Set(['arrowleft', 'a', 'arrowright', 'd', 'arrowup', 'w', 'arrowdown', 's']);
      if (moveKeys.has(key)) { event.preventDefault(); pressedKeys.current.add(key); }
      else if (!event.repeat && (key === 'f' || key === ' ')) {
        if (dialogueRef.current) actionRef.current.advance();
        else if (!locked.current && nearby.current) actionRef.current.inspect(nearby.current);
      } else if (!event.repeat && (key === 'i' || key === 'b')) actionRef.current.toggleInventory();
      else if (key === 'escape') {
        if (inventoryOpen) setInventoryOpen(false);
        else if (!dialogueRef.current) actionRef.current.exit();
      }
    };
    const keyUp = (event: KeyboardEvent) => pressedKeys.current.delete(event.key.toLowerCase());
    const blur = () => pressedKeys.current.clear();
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
      pressedKeys.current.clear();
    };
  }, [inventoryOpen]);

  useEffect(() => {
    let frame = 0;
    let previousTime = 0;
    let lastWalkFrame = -1;
    let wasWalking = false;

    const isBlocked = (x: number, y: number) => currentPropsRef.current.some((prop) => (
      Math.abs(prop.x - x) < PROP_BLOCK_DISTANCE && Math.abs(prop.y - y) < PROP_BLOCK_DISTANCE
    ));

    const animate = (time: number) => {
      const elapsed = previousTime === 0 ? 0 : Math.min(48, time - previousTime);
      previousTime = time;
      const player = playerRef.current;

      if (player) {
        const keys = pressedKeys.current;
        let dx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
        let dy = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
        const canMove = !locked.current;

        if (!canMove) dx = 0;
        if (!canMove) dy = 0;
        if (dx !== 0 || dy !== 0) {
          const length = Math.hypot(dx, dy);
          dx /= length;
          dy /= length;
          const step = WALK_SPEED * elapsed / 1000;
          const nextX = Math.max(WALK_BOUNDS.minX, Math.min(WALK_BOUNDS.maxX, positionRef.current.x + dx * step));
          const nextY = Math.max(WALK_BOUNDS.minY, Math.min(WALK_BOUNDS.maxY, positionRef.current.y + dy * step));

          if (!isBlocked(nextX, positionRef.current.y)) positionRef.current.x = nextX;
          if (!isBlocked(positionRef.current.x, nextY)) positionRef.current.y = nextY;

          const nextFacing: Facing = Math.abs(dx) >= Math.abs(dy)
            ? dx < 0 ? 'left' : 'right'
            : dy < 0 ? 'up' : 'down';
          if (facingRef.current !== nextFacing) {
            facingRef.current = nextFacing;
            setFacing(nextFacing);
          }
        }

        const walking = dx !== 0 || dy !== 0;
        if (walking) {
          const nextWalkFrame = Math.floor(time / 95) % 4;
          if (nextWalkFrame !== lastWalkFrame) {
            lastWalkFrame = nextWalkFrame;
            setWalkFrame(nextWalkFrame);
          }
        } else if (wasWalking) {
          setWalkFrame(null);
        }
        wasWalking = walking;

        const { x, y } = positionRef.current;
        player.style.left = `${(x + .5) * 100 / GRID_COLUMNS}%`;
        player.style.top = `${(y + .5) * 100 / GRID_ROWS}%`;
        player.classList.toggle('walking', walking);

        const gate = exitPropRef.current;
        if (
          sceneRef.current === 'home'
          && gateOpenRef.current
          && sceneTransitionRef.current === 'idle'
          && gate
          && x > gate.x - .45
          && Math.abs(y - gate.y) < .35
        ) {
          pressedKeys.current.clear();
          actionRef.current.inspect(gate);
        }

        const nearbyProp = [
          ...currentPropsRef.current,
          ...(gateOpenRef.current && gate ? [gate] : []),
        ]
          .map((prop) => ({ prop, distance: Math.abs(prop.x - x) + Math.abs(prop.y - y) }))
          .filter((entry) => entry.distance <= INTERACT_DISTANCE)
          .sort((left, right) => left.distance - right.distance)[0]?.prop ?? null;
        if (nearby.current?.id !== nearbyProp?.id) {
          nearby.current = nearbyProp;
          setNearProp(nearbyProp);
        }
      }

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  const tileStyle = (tile: Tile) => ({ left: `${(tile.x + 0.5) * 100 / GRID_COLUMNS}%`, top: `${(tile.y + 0.5) * 100 / GRID_ROWS}%` });
  const sceneName = scene === 'home' ? '金万山的旧居' : '山洞祭坛';
  const activeLine = dialogue?.[dialogueIndex];

  return <section className={`jin-game${clearedHome ? ' jin-home-cleared' : ''}${clearedHome && homeTaskMessageVisible ? ' jin-home-message' : ''}`}>
    <audio ref={memoryBgmRef} loop preload="auto" hidden aria-hidden="true"/>
    <div className="jin-frame">
      <>
        <div className={`jin-map jin-map-${scene}`} aria-label={`${t(sceneName)}`}>
          {scene === 'home' ? roomArt.map(({ name, x, y, width }) => (
            <img className={`jin-scenery ${name.startsWith('foreground-') || name === 'folding-screen' ? 'jin-foreground' : ''}`} key={name} src={asset(`${art}/room/${name}.png`)} style={{ left: `${x}%`, top: `${y}%`, width: `${width}%` }} alt="" draggable={false}/>
          )) : <img className="jin-scenery cave-scatter" src={asset(`${art}/cave/paper-and-coins.png`)} alt="" draggable={false}/>}
          {currentProps.map((prop) => <button className={`jin-prop prop-${prop.kind} ${examined.includes(prop.id) ? 'prop-examined' : ''} ${nearProp?.id === prop.id ? 'prop-nearby' : ''}`} style={tileStyle(prop)} key={prop.id} onClick={() => actionRef.current.inspect(prop)} aria-label={`${t("调查")}${t(prop.label)}`}>
            {prop.kind === 'ledger' && <img className="jin-prop-surface" src={asset(`${art}/room/small-cabinet.png`)} alt="" draggable={false}/>}
            <img className="jin-prop-art" src={asset(`${art}/${propArt[prop.kind]}.png`)} alt="" draggable={false}/>
            {!examined.includes(prop.id) && <img className="jin-marker" src={asset(`${art}/ui/investigate-marker.png`)} alt=""/>}
            <span>{t(prop.label)}</span>
          </button>)}
          {exitProp && <button className={`jin-prop prop-gate ${nearProp?.id === exitProp.id ? 'prop-nearby' : ''}`} style={tileStyle(exitProp)} onClick={() => actionRef.current.inspect(exitProp)} aria-label={t(exitProp.label)}><img className="jin-prop-art" src={asset(`${art}/${propArt.gate}.png`)} alt="" draggable={false}/><span>{t(exitProp.label)}</span></button>}
          {scene === 'home' && jinVisible && <div
            className={`jin-actor jin-young ${jinPosition.x !== 17 ? 'jin-leaving' : ''}`}
            style={{
              ...tileStyle(jinPosition),
              transitionDuration: `${JIN_CAVE_WALK_DURATION}ms`,
              transitionTimingFunction: 'linear',
            }}
          ><img src={asset('./art-test/jin-standing.png')} alt="" draggable={false}/></div>}
          <div className={`jin-actor jin-player${walkFrame !== null ? ' walking' : ''}`} ref={playerRef} style={tileStyle(positionRef.current)} aria-label={t("小孟婆")}>
            <div className="jin-player-art" style={{
              backgroundImage: `url('${art}/mengpo/${facing}-${walkFrame === null ? 'idle' : 'walk'}.png')`,
              backgroundSize: walkFrame === null ? '100% 100%' : '400% 100%',
              backgroundPosition: walkFrame === null ? '0 0' : `${walkFrame * 100 / 3}% 0`,
            }}/>
          </div>
        </div>
        <header className="jin-hud"><button className="jin-bag-button" onClick={() => setInventoryOpen(true)}>{t("背包")} <b>{inventory.length}</b></button></header>
      </>

      <TaskGuide
        variant="chapter-one"
        className={`jin-task-ui${sceneTransition === 'ui-out' || sceneTransition === 'out' ? ' is-leaving' : ''}${scene === 'cave' && !caveTaskUiVisible ? ' is-hidden' : ''}${scene === 'cave' && caveTaskUiVisible ? ' is-revealing' : ''}`}
        ready={scene === 'cave' ? caveTaskUiVisible : !introActive && !activeLine && (sceneTransition === 'idle' || sceneTransition === 'ui-out')}
        eyebrow="调查线索"
        title={scene === 'home' ? homeTaskMessageVisible ? '业门已开启，请前往揭露金万山的最终秘密。' : '恶的萌芽' : '仪式的掠影'}
        description={scene === 'home' ? homeTaskMessageVisible ? '' : '（调查简陋房屋中的物品，开启通往罪孽深处的门）' : '调查场景中的物品，还原祭祀的真相。'}
        items={scene === 'home' && homeTaskMessageVisible ? [] : currentProps.map((prop) => ({
          id: prop.id, label: prop.label, complete: examined.includes(prop.id), detail: examined.includes(prop.id) ? '已调查' : '待调查',
        }))}/>

      {(sceneTransition === 'out' || sceneTransition === 'in') && <div
        className={`scene-mask scene-mask-${sceneTransition} jin-scene-mask`}
        aria-hidden="true"
        onAnimationEnd={advanceSceneTransition}
      />}

      {activeLine && <>
        <DialogueAdvanceLayer onAdvance={advanceDialogue}/>
        <div key={`jin-line-${dialogueIndex}`} className={`vn-dialogue voice-${activeLine.speaker}${activeLine.speaker === 'narrator' ? ' is-narrator' : ''} jin-vn${openingLineFade ? ' is-opening-line' : ''}`}>
          {cast[activeLine.speaker].portrait && <img className="vn-bust" src={asset(`./art-test/${cast[activeLine.speaker].portrait}-portrait.png`)} alt="" draggable={false}/>}
          <div className="vn-box"><div className="vn-nameplate"><span className="eyebrow">{t('金万山的过往')}</span><strong>{t(cast[activeLine.speaker].name)}</strong>{cast[activeLine.speaker].role && <small>{t(cast[activeLine.speaker].role)}</small>}</div><p className="vn-text">{t(activeLine.text)}</p></div>
        </div>
      </>}

      {inventoryOpen && <div className="jin-overlay" onClick={() => setInventoryOpen(false)}><section className="inventory-card" onClick={(event) => event.stopPropagation()}><header><div><small>{t("记忆碎片")}</small><h2>{t("随身线索")}</h2></div><button onClick={() => setInventoryOpen(false)}>×</button></header>{inventory.length === 0 ? <p className="empty-bag">{t("背包还是空的。调查屋里的方块物件来收集线索。")}</p> : <div className="clue-list">{inventory.map((id, index) => <article key={id}><b>{String(index + 1).padStart(2, '0')}</b><div><strong>{t(clueById[id]?.name ?? '')}</strong><p>{t(clueById[id]?.description ?? '')}</p></div></article>)}</div>}<footer><span>{inventory.length} {t("件线索")}</span><button onClick={() => setInventoryOpen(false)}>{t("返回探索")}</button></footer></section></div>}
    </div>
  </section>;
}
