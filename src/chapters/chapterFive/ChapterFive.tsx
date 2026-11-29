'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import './chapterFive.css';
import type { ActorId, ChapterFivePhase, ChapterScene, DialogueLine, Winner } from './chapterFiveData';
import { buildChapterScenes, cast, commonOpeningScenes, soupActorsFor } from './chapterFiveData';
import { endingLin } from './endings/EndingLin';
import { endingJin } from './endings/EndingJin';
import { endingGu } from './endings/EndingGu';
import SceneBackground from './components/SceneBackground';
import DialogueBox from './components/DialogueBox';
import SanshengStone, { type StoneState } from './components/SanshengStone';
import SoupAnimation from './components/SoupAnimation';
import EndingTitle from './components/EndingTitle';
import { CharacterSprite } from './components/CharacterSprite';
import * as audio from './ambient';

const ENDINGS = { lin: endingLin, jin: endingJin, gu: endingGu } as const;
const BRANCH_START = commonOpeningScenes.length;

export default function ChapterFive({ winner, onExit }: { winner: Winner; onExit: () => void }) {
  const ending = ENDINGS[winner];
  const scenes = useMemo(() => buildChapterScenes(ending), [ending]);

  const [sceneIndex, setSceneIndex] = useState(0);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [stone, setStone] = useState<StoneState>('hidden');
  const [faded, setFaded] = useState<ActorId[]>([]);
  const [offered, setOffered] = useState<[ActorId, ActorId] | null>(null);
  const [locked, setLocked] = useState(() => (scenes[0]?.lines[0]?.lockMs ?? 0) > 0);
  const [branchCard, setBranchCard] = useState(false);
  const [fadeBlack, setFadeBlack] = useState(false);
  const [walking, setWalking] = useState(false);
  const [reacting, setReacting] = useState<ActorId | null>(null);
  const [muted, setMutedState] = useState(false);

  const lockTimer = useRef<number | null>(null);
  const fadeTimer = useRef<number | null>(null);
  const audioStarted = useRef(false);
  const advanceRef = useRef<() => void>(() => {});

  const scene: ChapterScene | undefined = scenes[sceneIndex];
  const line: DialogueLine | undefined = scene?.lines[dialogueIndex];
  const finished = !scene;
  const phase: ChapterFivePhase = scene?.phase ?? 'finished';
  const actionId = line?.action ?? null;
  const actionKey = actionId ? `${sceneIndex}-${dialogueIndex}` : null;

  const ensureAudio = useCallback(() => {
    audio.unlockAudio();
    if (!audioStarted.current) {
      audioStarted.current = true;
      audio.startRiver();
    }
  }, []);

  const clearTimers = useCallback(() => {
    if (lockTimer.current !== null) {
      window.clearTimeout(lockTimer.current);
      lockTimer.current = null;
    }
    if (fadeTimer.current !== null) {
      window.clearTimeout(fadeTimer.current);
      fadeTimer.current = null;
    }
  }, []);

  /* entering a line: stage actions, animation locks, sound cues (event-driven, repo style) */
  const runLine = useCallback(
    (nextSceneIndex: number, nextDialogueIndex: number) => {
      const nextScene = scenes[nextSceneIndex];
      if (!nextScene) {
        audio.stopRiver();
        return;
      }
      if (nextDialogueIndex === 0) {
        clearTimers();
        setFadeBlack(false);
        setWalking(false);
        setReacting(null);
        setLocked(false);
        if (nextScene.phase === 'afterlife') audio.stopRiver();
        else if (audioStarted.current) audio.startRiver();
      }
      const nextLine = nextScene.lines[nextDialogueIndex];
      if (!nextLine) return;
      switch (nextLine.action) {
        case 'river-in':
          if (audioStarted.current) audio.startRiver();
          break;
        case 'stone-appear':
          setStone('appeared');
          audio.chime();
          break;
        case 'stone-highlight':
          setStone('highlight');
          audio.chime();
          break;
        case 'soup-offer':
          setOffered(soupActorsFor[winner]);
          break;
        case 'soup-force-jin':
          setReacting('jin');
          audio.drinkSound();
          break;
        case 'soup-drink-lin':
          setReacting('lin');
          audio.drinkSound();
          break;
        case 'soup-drink-gu':
          setReacting('gu');
          audio.drinkSound();
          break;
        case 'door-close':
          audio.thud();
          break;
        case 'flashback-blood':
          audio.grimHit();
          break;
        case 'gu-hate':
          setReacting('gu');
          audio.grimHit();
          break;
        case 'walk-to-gate':
          setWalking(true);
          audio.whoosh();
          break;
        case 'fade-black':
          fadeTimer.current = window.setTimeout(() => setFadeBlack(true), 900);
          break;
      }
      if (nextLine.lockMs) {
        setLocked(true);
        lockTimer.current = window.setTimeout(() => {
          setLocked(false);
          setReacting(null);
          if (nextLine.action === 'soup-force-jin') setFaded((current) => (current.includes('jin') ? current : [...current, 'jin']));
          if (nextLine.action === 'soup-drink-lin') setFaded((current) => (current.includes('lin') ? current : [...current, 'lin']));
          if (nextLine.action === 'soup-drink-gu') setFaded((current) => (current.includes('gu') ? current : [...current, 'gu']));
        }, nextLine.lockMs);
      }
    },
    [scenes, winner, clearTimers],
  );

  const advance = useCallback(() => {
    ensureAudio();
    if (finished) return;
    if (branchCard) {
      setBranchCard(false);
      return;
    }
    if (locked) return;
    const total = scene?.lines.length ?? 0;
    if (dialogueIndex + 1 < total) {
      const next = dialogueIndex + 1;
      setDialogueIndex(next);
      runLine(sceneIndex, next);
      return;
    }
    const nextSceneIndex = sceneIndex + 1;
    if (nextSceneIndex === BRANCH_START) setBranchCard(true);
    setSceneIndex(nextSceneIndex);
    setDialogueIndex(0);
    runLine(nextSceneIndex, 0);
  }, [ensureAudio, finished, branchCard, locked, scene, dialogueIndex, sceneIndex, runLine]);

  useEffect(() => {
    advanceRef.current = advance;
  }, [advance]);

  /* mount: staged lock for the opening line + try ambient river under sticky activation */
  useEffect(() => {
    const first = scenes[0]?.lines[0];
    if (first?.lockMs) {
      lockTimer.current = window.setTimeout(() => setLocked(false), first.lockMs);
    }
    audio.unlockAudio();
    audioStarted.current = true;
    audio.startRiver();
    return () => {
      clearTimers();
      audio.stopRiver();
    };
  }, [scenes, clearTimers]);

  /* keyboard: space / enter advances, escape exits (repo control scheme) */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        advanceRef.current();
      } else if (event.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit]);

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    audio.setMuted(next);
    if (!next) ensureAudio();
  };

  const replay = () => {
    clearTimers();
    setSceneIndex(0);
    setDialogueIndex(0);
    setStone('hidden');
    setFaded([]);
    setOffered(null);
    setBranchCard(false);
    setFadeBlack(false);
    setWalking(false);
    setReacting(null);
    setLocked(false);
    runLine(0, 0);
  };

  if (finished) {
    return (
      <section className="cf-chapter" aria-label="第五章 · 轮回 — 结束">
        <div className="cf-stage cf-stage-final">
          <EndingTitle variant="final" ending={ending} onReplay={replay} onExit={onExit} />
        </div>
      </section>
    );
  }

  const background = line?.background ?? scene.background;
  const speaker = line && !line.stage ? line.speaker : null;
  const progress = Math.min(sceneIndex + 1, scenes.length);

  return (
    <section className={`cf-chapter cf-phase-${phase} cf-bg-${background}`} aria-label="第五章 · 轮回">
      <div className="cf-stage">
        <SceneBackground background={background} />
        {background === 'sansheng-bank' && <SanshengStone state={stone} winner={winner} />}

        {scene.cast.map((actor) => (
          <div
            key={actor}
            className={`cf-actor cf-slot-${actor}${walking && actor !== 'mengpo' ? ' cf-gate-walker' : ''}${walking && actor === winner ? ' cf-winner-ahead' : ''}`}
            data-react={reacting === actor && actionId ? actionId : undefined}
          >
            <CharacterSprite
              actor={actor}
              expression={speaker === actor ? line.expression ?? 'neutral' : 'neutral'}
              faded={faded.includes(actor) && phase !== 'afterlife'}
              walking={walking && actor !== 'mengpo'}
              label={cast[actor].name}
            />
          </div>
        ))}

        {phase === 'soup' && <SoupAnimation offered={offered} action={actionId} nonce={actionKey ?? '0'} />}

        {actionId === 'photo-tremble' && (
          <div key={actionKey} className="cf-photo-overlay" aria-hidden="true">
            <div className="cf-photo-card">
              <i />
              <b>寻人启事</b>
            </div>
          </div>
        )}

        {actionId === 'flashback-blood' && (
          <div key={actionKey} className="cf-flashback" aria-hidden="true">
            <div className="cf-blood-pool" />
            <div className="cf-fallen-gu">
              <CharacterSprite actor="gu" />
            </div>
          </div>
        )}

        {actionId === 'door-close' && (
          <div key={actionKey} className="cf-door-overlay" aria-hidden="true">
            <i />
            <b />
          </div>
        )}

        {scene.caption && (
          <div className="cf-zone-caption" key={`caption-${sceneIndex}`}>
            <small>{scene.sub ?? scene.act}</small>
            <strong>{scene.caption}</strong>
          </div>
        )}

        {line?.stage && (
          <div className="cf-stage-direction" onClick={() => advanceRef.current()} role="presentation">
            <span className="eyebrow">演出</span>
            <p>{line.text}</p>
            <span className="cf-direction-hint">{locked ? '演出进行中……' : '点击继续'}</span>
          </div>
        )}

        {line && !line.stage && (
          <DialogueBox line={line} act={scene.act} index={dialogueIndex} total={scene.lines.length} locked={locked} onAdvance={advance} />
        )}

        {branchCard && <EndingTitle variant="branch" ending={ending} onContinue={advance} />}

        <div className={`cf-fade-black${fadeBlack ? ' is-black' : ''}`} aria-hidden="true" />
        <div className="cf-opening-reveal" aria-hidden="true" />

        <header className="cf-header">
          <button onClick={onExit}>← 返回裁定入口</button>
          <div>
            <small>第五章 · 轮回</small>
            <strong>{scene.act}</strong>
          </div>
          <span className="cf-header-progress">
            幕 {progress} / {scenes.length}
          </span>
          <button className="cf-mute" onClick={toggleMute} aria-label={muted ? '打开声音' : '静音'}>
            {muted ? <span aria-hidden="true">🔇</span> : <span aria-hidden="true">🔊</span>}
          </button>
        </header>
      </div>
    </section>
  );
}
