import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { asset } from './assetUrls';
import DialogueAdvanceLayer from './components/DialogueAdvanceLayer';
import { useUiText } from './language';
import { setMengpoWalking, stopMengpoWalking } from './mengpoWalkAudio';
import './gu-memory-prestory.css';

const ORIGINAL_SPAWN_X = 1610;
const PLAYER_BODY_WIDTH = 46;
const NARRATION_TRIGGER_X = ORIGINAL_SPAWN_X + PLAYER_BODY_WIDTH * 3;
const PLAYER_START_X = NARRATION_TRIGGER_X + PLAYER_BODY_WIDTH * 3;
const BASE_ROOM_WIDTH = 1900;
const ROOM_WIDTH = BASE_ROOM_WIDTH + PLAYER_BODY_WIDTH * 3;
const MIN_CAMERA_TRAVEL = 360;
const REFERENCE_SCENE_HEIGHT = 720;
const SPAWN_WALK_SPEED = 115;
const APPROACH_SPEED = 190;
const TOUCH_ANIMATION_MS = 2600;
const NARRATION_FADE_MS = 1600;
const CAMERA_FLIGHT_MS = 8400;
const TRANSITION_FADE_MS = 900;
const DESK_LEFT = 820;
const CUP_DESK_LEFT = 0.61;
const CUP_DESK_WIDTH = 0.08;
const PLAYER_VISUAL_HALF_WIDTH = 56;
const CUP_RIGHT_GAP = PLAYER_BODY_WIDTH / 2 - PLAYER_BODY_WIDTH / 3;

const openingNarration = '这个空间看起来稳固许多，明明是相同的布置，但桌上完好的茶杯、整齐的文件都在明示着——此时还在案发以前。';
const touchNarration = '小孟婆碰了碰茶杯，不出意外看到了争执的始末。';

type SecondSceneSpeaker = 'narrator' | 'friend' | 'gu' | 'mengpo';
type SecondSceneLine = {
  speaker: SecondSceneSpeaker;
  text: string;
  openingFade?: boolean;
  closingFade?: boolean;
};

const secondSceneLines: readonly SecondSceneLine[] = [
  { speaker: 'narrator', text: '朋友站在顾沉的办公桌前，神情愠怒，连日来的变故令他形容憔悴，与之相对的，顾沉看起来却似乎格外神采奕奕。', openingFade: true },
  { speaker: 'friend', text: '顾沉，最近账目上的几笔款项始终对不上。我已经查过几次，希望你能给我一个解释。' },
  { speaker: 'narrator', text: '顾沉脸上的得意凝滞了，他握紧了手中的茶杯。' },
  { speaker: 'gu', text: '你一定是被有心之人蒙蔽了......' },
  { speaker: 'narrator', text: '他下意识狡辩，抬头却撞见朋友眼中无法掩饰的憔悴和失望。' },
  { speaker: 'friend', text: '事到如今，你还在试图骗我！' },
  { speaker: 'narrator', text: '情绪激动之下，他高举起待客用的茶杯，狠狠摔在地上。', closingFade: true },
  { speaker: 'mengpo', text: '看来两人之间存在不可调和的经济纠纷。', openingFade: true },
  { speaker: 'narrator', text: '被这思路启发，她开始翻看旁边的几摞文件。', closingFade: true },
];

const cast: Record<SecondSceneSpeaker, { name: string; role: string; portrait?: string }> = {
  narrator: { name: '旁白', role: '' },
  friend: { name: '朋友', role: '', portrait: 'gu-friend' },
  gu: { name: '顾沉', role: '记忆中的合伙人', portrait: 'gu' },
  mengpo: { name: '小孟婆', role: '新任引渡人', portrait: 'mengpo' },
};

const officeArt = [
  { asset: 'frosted-window', x: 220, bottom: 54, height: 30 },
  { asset: 'evidence-board', x: 860, bottom: 53, height: 32 },
  { asset: 'filing-cabinet', x: 650, bottom: 29, height: 36 },
  { asset: 'bookcase', x: 1550, bottom: 29, height: 54 },
  { asset: 'loose-floor-papers', x: 630, bottom: 29, height: 4 },
  { asset: 'torn-paper-foreground', x: 0, bottom: 80, height: 20 },
] as const;

type ScenePhase =
  | 'waiting'
  | 'spawnWalk'
  | 'firstNarrationIn'
  | 'firstNarrationReady'
  | 'firstNarrationOut'
  | 'camera'
  | 'approach'
  | 'touch'
  | 'touchReady'
  | 'touchClosing'
  | 'sceneOut'
  | 'secondReveal'
  | 'secondDialogue'
  | 'secondEnded';

function OfficeRoom({ deskRef, children }: { deskRef?: RefObject<HTMLDivElement | null>; children?: ReactNode }) {
  return <>
    <div className="gu-office-wall" />
    <div className="gu-office-floor" />
    <div className="gu-office-night-light" aria-hidden="true" />
    {officeArt.map(({ asset: propName, x, bottom, height }) => <img
      className="gu-office-prop"
      key={propName}
      src={asset(`./gu-memory/${propName}.png`)}
      style={{ left: x, bottom: `${bottom}%`, height: `${height}%` }}
      alt=""
      draggable={false}
    />)}
    <div className="gu-office-furniture gu-office-cupboard" aria-hidden="true">
      <img className="gu-furniture-base" src={asset('./gu-memory/low-cupboard.png')} alt="" />
      <img className="gu-cupboard-plant" src={asset('./gu-memory/potted-plant.png')} alt="" />
      <img className="gu-cupboard-documents" src={asset('./gu-memory/cabinet-documents.png')} alt="" />
    </div>
    <div className="gu-office-furniture gu-office-desk" ref={deskRef}>
      <img className="gu-furniture-base" src={asset('./gu-memory/long-desk.png')} alt="" />
      <img className="gu-desk-documents" src={asset('./gu-memory/desk-documents.png')} alt="" />
      <img className="gu-desk-lamp" src={asset('./gu-memory/desk-lamp.png')} alt="" />
      <img
        className="gu-prestory-intact-cup"
        src={asset('./gu-memory/evidence-cup-intact.png')}
        alt="摆在桌上的完好茶杯"
        draggable={false}
      />
    </div>
    {children}
  </>;
}

export default function GuMemoryPrestoryScene({
  onExit,
  sceneRevealComplete,
}: {
  onExit: () => void;
  sceneRevealComplete: boolean;
}) {
  const t = useUiText();
  const viewportRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const [cameraTravel, setCameraTravel] = useState(MIN_CAMERA_TRAVEL);
  const sceneScaleRef = useRef(1);
  const [scenePhase, setScenePhase] = useState<ScenePhase>('waiting');
  const [secondDialogueIndex, setSecondDialogueIndex] = useState(0);
  const [secondDialogueClosing, setSecondDialogueClosing] = useState(false);
  const secondDialogueCloseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const updateCameraTravel = () => {
      if (viewport.clientWidth <= 0) return;
      setCameraTravel(Math.max(MIN_CAMERA_TRAVEL, ROOM_WIDTH - viewport.clientWidth));
      if (viewport.clientHeight > 0) sceneScaleRef.current = viewport.clientHeight / REFERENCE_SCENE_HEIGHT;
    };
    updateCameraTravel();
    const observer = new ResizeObserver(updateCameraTravel);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!sceneRevealComplete || scenePhase !== 'waiting') return;
    setScenePhase('spawnWalk');
  }, [scenePhase, sceneRevealComplete]);

  useEffect(() => {
    let timer = 0;
    if (scenePhase === 'firstNarrationIn') {
      timer = window.setTimeout(() => setScenePhase('firstNarrationReady'), NARRATION_FADE_MS);
    } else if (scenePhase === 'firstNarrationOut') {
      timer = window.setTimeout(() => setScenePhase('camera'), TRANSITION_FADE_MS);
    } else if (scenePhase === 'camera') {
      timer = window.setTimeout(() => setScenePhase('approach'), CAMERA_FLIGHT_MS);
    } else if (scenePhase === 'touch') {
      timer = window.setTimeout(() => setScenePhase('touchReady'), TOUCH_ANIMATION_MS);
    } else if (scenePhase === 'touchClosing') {
      timer = window.setTimeout(() => setScenePhase('sceneOut'), TRANSITION_FADE_MS);
    } else if (scenePhase === 'sceneOut') {
      timer = window.setTimeout(() => {
        setSecondDialogueIndex(0);
        setScenePhase('secondReveal');
      }, TRANSITION_FADE_MS);
    } else if (scenePhase === 'secondReveal') {
      timer = window.setTimeout(() => setScenePhase('secondDialogue'), TRANSITION_FADE_MS);
    }
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [scenePhase]);

  useEffect(() => {
    const spawnWalking = scenePhase === 'spawnWalk';
    const approachWalking = scenePhase === 'approach';
    if (!spawnWalking && !approachWalking) return;
    const player = playerRef.current;
    if (!player) {
      setScenePhase(spawnWalking ? 'firstNarrationIn' : 'touch');
      return;
    }

    let startX = NARRATION_TRIGGER_X;
    let targetX = NARRATION_TRIGGER_X;
    let speed = SPAWN_WALK_SPEED;
    if (spawnWalking) {
      startX = PLAYER_START_X;
      targetX = NARRATION_TRIGGER_X;
    } else {
      const desk = deskRef.current;
      if (!desk) {
        setScenePhase('touch');
        return;
      }
      const deskWidth = desk.offsetWidth;
      const cupCenterX = DESK_LEFT + deskWidth * CUP_DESK_LEFT;
      const cupHalfWidth = deskWidth * CUP_DESK_WIDTH / 2;
      const sceneScale = sceneScaleRef.current;
      targetX = cupCenterX + cupHalfWidth + (CUP_RIGHT_GAP + PLAYER_VISUAL_HALF_WIDTH) * sceneScale;
      speed = APPROACH_SPEED;
    }
    const startedAt = performance.now();
    const duration = Math.abs(targetX - startX) / speed * 1000;
    let frame = 0;

    setMengpoWalking('gu-memory-prestory', true);
    const move = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const x = startX + (targetX - startX) * progress;
      player.style.left = `${x}px`;
      if (progress < 1) {
        frame = requestAnimationFrame(move);
        return;
      }
      stopMengpoWalking('gu-memory-prestory');
      setScenePhase(spawnWalking ? 'firstNarrationIn' : 'touch');
    };
    frame = requestAnimationFrame(move);
    return () => {
      cancelAnimationFrame(frame);
      stopMengpoWalking('gu-memory-prestory');
    };
  }, [scenePhase]);

  const continueStory = () => {
    if (scenePhase === 'firstNarrationReady') setScenePhase('firstNarrationOut');
    else if (scenePhase === 'touchReady') setScenePhase('touchClosing');
  };

  const advanceSecondDialogue = () => {
    if (scenePhase !== 'secondDialogue' || secondDialogueClosing) return;
    const finish = () => {
      setSecondDialogueClosing(false);
      if (secondDialogueIndex < secondSceneLines.length - 1) {
        setSecondDialogueIndex((index) => index + 1);
        return;
      }
      setScenePhase('secondEnded');
    };
    if (!secondLine.closingFade) {
      finish();
      return;
    }
    setSecondDialogueClosing(true);
    secondDialogueCloseTimerRef.current = window.setTimeout(() => {
      secondDialogueCloseTimerRef.current = null;
      finish();
    }, TRANSITION_FADE_MS);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onExit();
        return;
      }
      if (event.repeat) return;
      const key = event.key.toLowerCase();
      if ((key === ' ' || key === 'f') && (scenePhase === 'firstNarrationReady' || scenePhase === 'touchReady')) {
        event.preventDefault();
        continueStory();
      } else if ((key === ' ' || key === 'f') && scenePhase === 'secondDialogue') {
        event.preventDefault();
        advanceSecondDialogue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit, scenePhase, secondDialogueClosing, secondDialogueIndex]);

  useEffect(() => () => {
    stopMengpoWalking('gu-memory-prestory');
    if (secondDialogueCloseTimerRef.current !== null) {
      window.clearTimeout(secondDialogueCloseTimerRef.current);
    }
  }, []);

  const showingSecondScene = scenePhase === 'secondReveal' || scenePhase === 'secondDialogue' || scenePhase === 'secondEnded';
  const firstNarrationVisible = scenePhase === 'firstNarrationIn' || scenePhase === 'firstNarrationReady' || scenePhase === 'firstNarrationOut';
  const touchNarrationVisible = scenePhase === 'touch' || scenePhase === 'touchReady' || scenePhase === 'touchClosing';
  const playerWalking = scenePhase === 'spawnWalk' || scenePhase === 'approach';
  const cameraStartX = -cameraTravel * 2;
  const cameraLeftX = -cameraTravel;
  const secondLine = secondSceneLines[secondDialogueIndex];

  return <section
    className={`gu-prestory-chapter ${scenePhase === 'firstNarrationReady' || scenePhase === 'touchReady' ? 'is-continue-ready' : ''}`}
    aria-label={t('顾沉 · 新场景一测试')}
  >
    {!showingSecondScene && <div className={`gu-prestory-scene-one${scenePhase === 'sceneOut' ? ' is-leaving' : ''}`}>
      <div className="gu-viewport gu-prestory-viewport" ref={viewportRef}>
        <div
          className={`gu-world gu-prestory-world${scenePhase === 'camera' ? ' is-panning' : ''}`}
          style={{
            width: ROOM_WIDTH + cameraTravel * 2,
            transform: `translate3d(${cameraStartX}px,0,0)`,
            '--gu-prestory-start-x': `${cameraStartX}px`,
            '--gu-prestory-left-x': `${cameraLeftX}px`,
            '--gu-narration-fade': `${NARRATION_FADE_MS}ms`,
            '--gu-camera-flight': `${CAMERA_FLIGHT_MS}ms`,
            '--gu-touch-duration': `${TOUCH_ANIMATION_MS}ms`,
          } as CSSProperties}
        >
          <div className="gu-prestory-room" style={{ left: cameraTravel, width: ROOM_WIDTH }}>
            <OfficeRoom deskRef={deskRef}>
              <div
                className={`gu-player gu-prestory-player face-left${playerWalking ? ' walking' : ''}`}
                ref={playerRef}
                style={{ left: PLAYER_START_X }}
                aria-label="小孟婆"
              ><i className={`gu-player-sprite${['touch', 'touchReady', 'touchClosing', 'sceneOut'].includes(scenePhase) ? ' gu-prestory-touch-sprite' : ''}`} /></div>
            </OfficeRoom>
          </div>
        </div>
      </div>

      <button type="button" className="gu-prestory-exit" onClick={onExit}>
        <span aria-hidden="true">←</span> {t('返回主页面')}
      </button>

      {firstNarrationVisible && <>
        <div
          key="opening-narration"
          className={`gu-dialogue gu-prestory-narration voice-narrator is-narrator${scenePhase === 'firstNarrationIn' ? ' is-entering' : ''}${scenePhase === 'firstNarrationOut' ? ' is-closing-fade' : ''}`}
        >
          <div className="gu-dialogue-box">
            <div className="gu-name"><strong>{t('旁白')}</strong></div>
            <p>{t(openingNarration)}</p>
          </div>
        </div>
        <DialogueAdvanceLayer onAdvance={continueStory} locked={scenePhase !== 'firstNarrationReady'} hint="点击继续" />
      </>}

      {touchNarrationVisible && <>
        <div
          key="touch-narration"
          className={`gu-dialogue gu-prestory-narration gu-prestory-touch-narration voice-narrator is-narrator${scenePhase === 'touch' ? ' is-entering' : ''}${scenePhase === 'touchClosing' ? ' is-closing-fade' : ''}`}
        >
          <div className="gu-dialogue-box">
            <div className="gu-name"><strong>{t('旁白')}</strong></div>
            <p>{t(touchNarration)}</p>
          </div>
        </div>
        <DialogueAdvanceLayer onAdvance={continueStory} locked={scenePhase !== 'touchReady'} hint="点击继续" />
      </>}
    </div>}

    {showingSecondScene && <div className={`gu-prestory-scene-two${scenePhase === 'secondReveal' ? ' is-entering' : ''}`}>
      <div className="gu-viewport gu-prestory-viewport">
        <div
          className="gu-world gu-prestory-world"
          style={{ width: ROOM_WIDTH + cameraTravel * 2, transform: `translate3d(${cameraStartX}px,0,0)` }}
        >
          <div className="gu-prestory-room" style={{ left: cameraTravel, width: ROOM_WIDTH }}>
            <OfficeRoom>
              <img className="gu-prestory-second-person is-friend" src={asset('./art-test/gu-friend-portrait.png')} alt="合作伙伴" draggable={false} />
              <img className="gu-prestory-second-person is-gu" src={asset('./art-test/gu-standing.png')} alt="顾沉" draggable={false} />
            </OfficeRoom>
          </div>
        </div>
      </div>

      <button type="button" className="gu-prestory-exit" onClick={onExit}>
        <span aria-hidden="true">←</span> {t('返回主页面')}
      </button>

      {scenePhase === 'secondDialogue' && <>
        <DialogueAdvanceLayer onAdvance={advanceSecondDialogue} locked={secondDialogueClosing} hint={secondDialogueClosing ? '' : '点击继续'} />
        <div
          key={`second-dialogue-${secondDialogueIndex}`}
          className={`gu-dialogue second-scene-dialogue voice-${secondLine.speaker}${secondLine.speaker === 'narrator' ? ' is-narrator' : ''}${secondLine.openingFade ? ' is-opening-line' : ''}${secondDialogueClosing ? ' is-closing-fade' : ''}`}
        >
          {cast[secondLine.speaker].portrait && (secondLine.speaker === 'friend'
            ? <div className="vn-bust gu-friend-bust gu-prestory-friend-bust"><img src={asset(`./art-test/${cast[secondLine.speaker].portrait}-portrait.png`)} alt="" draggable={false} /></div>
            : <img className="vn-bust" src={asset(`./art-test/${cast[secondLine.speaker].portrait}-portrait.png`)} alt="" draggable={false} />)}
          <div className="gu-dialogue-box">
            <div className="gu-name">
              <small>{t('顾沉的过往')}</small>
              <strong>{t(cast[secondLine.speaker].name)}</strong>
              {secondLine.speaker !== 'narrator' && cast[secondLine.speaker].role && <span>{t(cast[secondLine.speaker].role)}</span>}
            </div>
            <p>{t(secondLine.text)}</p>
          </div>
        </div>
      </>}
    </div>}
  </section>;
}
