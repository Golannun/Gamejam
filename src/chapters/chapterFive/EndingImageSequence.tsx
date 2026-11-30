import { useEffect, useRef, useState } from 'react';

type EndingImageSequenceProps = {
  src: string;
  alt: string;
  onComplete: () => void;
  fadeIn?: boolean;
  fadeOut?: boolean;
  holdDuration?: number;
  startFadingOut?: boolean;
};

type ImagePhase = 'loading' | 'revealing' | 'holding' | 'hiding';

export default function EndingImageSequence({
  src,
  alt,
  onComplete,
  fadeIn = false,
  fadeOut = false,
  holdDuration = 3000,
  startFadingOut = false,
}: EndingImageSequenceProps) {
  const [phase, setPhase] = useState<ImagePhase>(
    startFadingOut ? 'hiding' : fadeIn ? 'loading' : 'holding',
  );
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (phase !== 'holding') return;
    const timer = window.setTimeout(() => {
      if (fadeOut) setPhase('hiding');
      else if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    }, holdDuration);
    return () => window.clearTimeout(timer);
  }, [fadeOut, holdDuration, phase, src]);

  return <div className="cfive-cg-stage">
    <img
      className="cfive-ending-image"
      src={src}
      alt={alt}
      draggable={false}
      onLoad={() => setPhase((current) => current === 'loading' ? 'revealing' : current)}
    />
    {phase === 'loading' && <div className="scene-mask" aria-hidden="true"/>}
    {phase === 'revealing' && <div
      className="scene-mask scene-mask-in"
      aria-hidden="true"
      onAnimationEnd={() => setPhase('holding')}
    />}
    {phase === 'hiding' && <div
      className="scene-mask scene-mask-out"
      aria-hidden="true"
      onAnimationEnd={() => {
        if (completedRef.current) return;
        completedRef.current = true;
        onCompleteRef.current();
      }}
    />}
  </div>;
}
