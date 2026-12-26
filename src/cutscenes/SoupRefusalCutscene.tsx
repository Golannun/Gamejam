import { useUiText } from "../language";
import { asset } from '../assetUrls';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChapterSettingsDock } from '../components/TaskGuide';
import './soup-refusal.css';

const frames = {
  table: 'table',
  offer: 'mengpo-offer-extended',
  bowl: 'bowl',
  linReach: 'lin-reach',
  jinReach: 'jin-reach',
  guReach: 'gu-reach',
  lin: 'lin-refuse',
  jin: 'jin-refuse',
  gu: 'gu-refuse',
} as const;

type Layer = keyof typeof frames;
type Pose = { x: number; y: number; opacity?: number; angle?: number };
type Motion = { layer: Layer; from: Pose; to: Pose; duration: number };
type Beat = { motions?: Motion[]; hold?: number };
type Guest = 'lin' | 'jin' | 'gu';
const reachLayers = { lin: 'linReach', jin: 'jinReach', gu: 'guReach' } as const;
const reachPoses: Record<Guest, Pose> = { lin: { x: 16, y: -8 }, jin: { x: 40, y: 0.3, angle: 22 }, gu: { x: 51.5, y: -3.7 } };
type Line = { speaker: Guest | 'mengpo' | 'narrator'; text: string; openingFade?: boolean; closingFade?: boolean };

const lines: Line[] = [
  { speaker: 'mengpo', text: '想清楚了，你们当真都不愿主动喝汤？' },
  { speaker: 'narrator', text: '小孟婆向三人确认，得到了一阵短暂的静默。', closingFade: true },
  { speaker: 'lin', text: '不行……我还不能忘记她。', closingFade: true },
  { speaker: 'jin', text: '这碗汤，我不能喝。', closingFade: true },
  { speaker: 'gu', text: '我不能忘了那个人。', closingFade: true },
  { speaker: 'mengpo', text: '……看来，得先听听你们的理由。', closingFade: true },
];

const timing = { fade: 500, serve: 1060, pause: 430, crossfade: 400, handExit: 600, offerWithdraw: 1100 };
const offer = { x: 30, y: 39 };
const bowl = { x: 40, y: 37 };
const hidden = { opacity: 0 };
const table = { x: 0, y: 0 };
const below = (pose: Pose) => ({ ...pose, y: pose.y + 39 });
const bowlAfterLin = { ...bowl, y: 40.3 };
const bowlAfterGu = { x: 36.2, y: 41.6, angle: -6 };
const lower = (pose: Pose) => ({ ...pose, y: pose.y + 3.3 });
const guests: Record<Guest, { at: Pose; entry: Pose; approach: number; bowlAfter?: Pose; response: number }> = {
  lin: { at: { x: 16, y: -5 }, entry: { x: 11, y: -48 }, approach: 1110, bowlAfter: bowlAfterLin, response: 475 },
  jin: { at: lower({ x: 39, y: -4 }), entry: lower({ x: 41, y: -55 }), approach: 990, response: 440 },
  gu: { at: lower({ x: 47.8, y: -11 }), entry: lower({ x: 67, y: -38 }), approach: 850, bowlAfter: bowlAfterGu, response: 380 },
};

function frame({ x, y, opacity = 1, angle = 0 }: Pose) {
  return { left: `${x}%`, top: `${y}%`, opacity, transform: `rotate(${angle}deg)` };
}

const move = (layer: Layer, from: Pose, to: Pose, duration: number): Motion => ({ layer, from, to, duration });
const serve: Beat = { motions: [
  move('offer', below(offer), offer, timing.serve),
  move('bowl', below(bowl), bowl, timing.serve),
], hold: timing.pause };

async function playBeat(layers: Partial<Record<Layer, HTMLImageElement>>, beat: Beat, signal: AbortSignal) {
  if (signal.aborted) return;
  const animations = (beat.motions ?? []).map(({ layer, from, to, duration }) => {
    const element = layers[layer]!;
    return { element, to, animation: element.animate([frame(from), frame(to)], {
      duration, easing: 'ease-in-out', fill: 'forwards',
    }) };
  });
  const cancel = () => animations.forEach(({ animation }) => animation.cancel());
  signal.addEventListener('abort', cancel, { once: true });
  try {
    await Promise.all(animations.map(({ animation }) => animation.finished));
    for (const { element, to } of animations) Object.assign(element.style, frame(to));
  } finally {
    signal.removeEventListener('abort', cancel);
    cancel();
  }

  if (!beat.hold || signal.aborted) return;
  await new Promise<void>((resolve) => {
    const end = () => {
      window.clearTimeout(timer);
      signal.removeEventListener('abort', end);
      resolve();
    };
    const timer = window.setTimeout(end, beat.hold);
    signal.addEventListener('abort', end, { once: true });
  });
}

export default function SoupRefusalCutscene({ onFinish, renderDialogue, active = true }: {
  onFinish: () => void;
  renderDialogue: (line: Line, index: number, total: number, advance: () => void) => ReactNode;
  active?: boolean;
}) {
  const t = useUiText();
  const stage = useRef<HTMLDivElement>(null);
  const playback = useRef<AbortController>(null);
  const finishCallback = useRef(onFinish);
  const completed = useRef(false);
  const advanceRef = useRef<(() => void) | null>(null);
  const [lineIndex, setLineIndex] = useState<number | null>(null);
  finishCallback.current = onFinish;

  const finish = () => {
    if (completed.current) return;
    completed.current = true;
    playback.current?.abort();
    advanceRef.current?.();
    finishCallback.current();
  };

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    playback.current = controller;
    const { signal } = controller;
    const layers = Object.fromEntries(Array.from(stage.current!.querySelectorAll('img'), (img) => [img.dataset.layer, img])) as Partial<Record<Layer, HTMLImageElement>>;
    const play = (beat: Beat) => playBeat(layers, beat, signal);
    const speak = (index: number) => {
      if (signal.aborted) return Promise.resolve();
      setLineIndex(index);
      return new Promise<void>((resolve) => {
        advanceRef.current = () => {
          advanceRef.current = null;
          if (!signal.aborted) setLineIndex(null);
          resolve();
        };
      });
    };

    const run = async () => {
      const readiness = await Promise.allSettled(Object.entries(layers).map(async ([id, layer]) => {
        await layer.decode();
        return id;
      }));
      if (signal.aborted) return;
      const ready = new Set(readiness.flatMap((result) => result.status === 'fulfilled' ? [result.value] : []));
      if (['table', 'offer', 'bowl', 'lin', 'jin', 'gu'].some((id) => !ready.has(id))) {
        throw new Error('Missing required soup refusal artwork');
      }

      await play({ motions: [move('table', { ...table, ...hidden }, table, timing.fade)] });
      await play(serve);
      await speak(0);
      await speak(1);
      await play({ motions: [move('offer', offer, { ...below(offer), ...hidden }, timing.offerWithdraw)] });

      let bowlPose = bowl;
      for (const [index, guest] of (['lin', 'jin', 'gu'] as const).entries()) {
        if (signal.aborted) return;
        const { at, entry, approach, bowlAfter, response } = guests[guest];
        const reach = ready.has(reachLayers[guest]) ? reachLayers[guest] : guest;
        const reachAt = reach === guest ? at : reachPoses[guest];
        await play({ motions: [move(reach, { ...entry, ...hidden }, reachAt, approach)], hold: timing.pause });
        if (reach !== guest) {
          await play({ motions: [
            move(reach, reachAt, { ...reachAt, ...hidden }, timing.crossfade),
            move(guest, { ...at, ...hidden }, at, timing.crossfade),
          ] });
        }
        const handAfter = bowlAfter
          ? {
            ...at,
            x: at.x + bowlAfter.x - bowlPose.x,
            y: at.y + bowlAfter.y - bowlPose.y,
          }
          : at;
        const motions: Motion[] = [move(guest, at, handAfter, response)];
        if (bowlAfter) {
          motions.push(move('bowl', bowlPose, bowlAfter, response));
          bowlPose = bowlAfter;
        }
        await play({ motions });
        const restingBowl = guest === 'gu' && bowlAfter ? { ...bowlAfter, angle: -2 } : bowlAfter;
        if (guest === 'gu' && bowlAfter) {
          await play({ motions: [move('bowl', bowlAfter, restingBowl!, 175)] });
          bowlPose = restingBowl!;
        }
        await speak(index + 2);
        await play({ motions: [move(guest, handAfter, { ...entry, ...hidden }, timing.handExit)] });
      }
      await speak(5);
    };

    void run().catch((error: unknown) => {
      if (!signal.aborted) console.error('Could not play the Chapter Two opening', error);
    }).then(() => {
      if (!signal.aborted && !completed.current) {
        completed.current = true;
        finishCallback.current();
      }
    });

    return () => {
      controller.abort();
      advanceRef.current?.();
    };
  }, [active]);

  const advance = () => advanceRef.current?.();
  return <section className="soup-refusal" aria-label="第二章开场 · 递汤" onKeyDown={(event) => {
    if (lineIndex === null || event.target instanceof HTMLButtonElement || event.repeat) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      advance();
    }
  }} tabIndex={-1} ref={(element) => { if (element && !element.contains(document.activeElement)) element.focus(); }}>
    <div className="soup-refusal-stage" ref={stage}>
      <div className="soup-refusal-art" aria-hidden="true">
        {Object.entries(frames).map(([id, file]) => (
          <img key={id} className={`soup-refusal-${id}`} data-layer={id}
            src={asset(`./chapter-two/soup-opening/${file}.png`)} alt="" draggable={false} style={{ opacity: 0 }}/>
        ))}
      </div>
      {lineIndex !== null && renderDialogue(lines[lineIndex], lineIndex, lines.length, advance)}
    </div>
    {active && <ChapterSettingsDock/>}
    {active && <button type="button" className="soup-refusal-skip" onClick={finish}>{t("跳过")}</button>}
  </section>;
}
