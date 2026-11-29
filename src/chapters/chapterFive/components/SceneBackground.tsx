'use client';

import { useEffect, useState } from 'react';
import { backgroundImage, type BackgroundId } from '../chapterFiveData';

export default function SceneBackground({
  background,
  kenBurns = true,
}: {
  background: BackgroundId;
  kenBurns?: boolean;
}) {
  const [current, setCurrent] = useState<BackgroundId>(background);
  const [previous, setPrevious] = useState<BackgroundId | null>(null);

  if (background !== current) {
    setPrevious(current);
    setCurrent(background);
  }

  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), 1400);
    return () => window.clearTimeout(timer);
  }, [previous, current]);

  return (
    <div className="cf-scene-bg" aria-hidden="true">
      {previous && <img key={`prev-${previous}`} className="cf-bg-image" src={backgroundImage[previous]} alt="" draggable={false} />}
      <img
        key={current}
        className={`cf-bg-image cf-bg-enter${kenBurns ? ' cf-bg-kenburns' : ''}`}
        src={backgroundImage[current]}
        alt=""
        draggable={false}
        onError={(event) => {
          event.currentTarget.style.opacity = '0';
        }}
      />
      <div className="cf-fog cf-fog-one" />
      <div className="cf-fog cf-fog-two" />
      <div className="cf-vignette" />
      <div className="cf-ground-shade" />
    </div>
  );
}
