import { useEffect, useState } from 'react';

type SequenceStage = 'toImage' | 'imageReveal' | 'imageHold' | 'fromImage' | 'sceneReveal' | 'sceneHold' | 'sceneClose';

type EndingImageSequenceProps = {
  src: string;
  alt: string;
  revealScene: boolean;
  onComplete: () => void;
};

export default function EndingImageSequence({ src, alt, revealScene, onComplete }: EndingImageSequenceProps) {
  const [stage, setStage] = useState<SequenceStage>('toImage');

  useEffect(() => {
    if (stage !== 'imageHold') return;
    const timer = window.setTimeout(() => setStage('fromImage'), 3000);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'sceneHold') return;
    const timer = window.setTimeout(() => setStage('sceneClose'), 1200);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const showImage = stage === 'imageReveal' || stage === 'imageHold' || stage === 'fromImage';
  const maskClass = stage === 'toImage' || stage === 'fromImage' || stage === 'sceneClose'
    ? 'is-closing'
    : stage === 'sceneReveal'
      ? 'is-revealing'
      : '';

  return <>
    {showImage && <img
      className={`cfive-ending-image${stage === 'imageReveal' ? ' is-revealing' : ''}`}
      src={src}
      alt={alt}
      draggable={false}
      onAnimationEnd={stage === 'imageReveal' ? () => setStage('imageHold') : undefined}
    />}
    {maskClass && <div
      className={`cfive-sequence-mask ${maskClass}`}
      aria-hidden="true"
      onAnimationEnd={() => {
        if (stage === 'toImage') setStage('imageReveal');
        else if (stage === 'fromImage') {
          if (revealScene) setStage('sceneReveal');
          else onComplete();
        } else if (stage === 'sceneReveal') setStage('sceneHold');
        else if (stage === 'sceneClose') onComplete();
      }}
    />}
  </>;
}
