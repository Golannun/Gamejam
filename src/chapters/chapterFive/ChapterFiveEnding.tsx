import { useEffect, useRef, useState } from 'react';
import EndSeal from '../../components/EndSeal';

const CREDITS_DELAY = 3000;
const CREDITS_HOLD = 3000;

export default function ChapterFiveEnding({ onComplete }: { onComplete: () => void }) {
  const [showCredits, setShowCredits] = useState(false);
  const [creditsSettled, setCreditsSettled] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  onCompleteRef.current = onComplete;

  useEffect(() => {
    const timer = window.setTimeout(() => setShowCredits(true), CREDITS_DELAY);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!creditsSettled) return;
    const timer = window.setTimeout(() => {
      if (completedRef.current) return;
      completedRef.current = true;
      onCompleteRef.current();
    }, CREDITS_HOLD);
    return () => window.clearTimeout(timer);
  }, [creditsSettled]);

  return <>
    <div className="cfour-ending-mask is-visible" aria-hidden="true"/>
    <section className={`cfour-ending chapter-end cfive-finale${showCredits ? ' is-credits' : ''}`}>
      <div className="cfive-ending-title-group">
        <EndSeal/>
        <h2>第五章终了</h2>
      </div>
      {showCredits && <div className="cfive-credits" aria-label="制作人员" onAnimationEnd={() => setCreditsSettled(true)}>
        <p>程序：<b>金宣宇、郭婷婷</b></p>
        <p>美术：<b>申嘉悦</b></p>
        <p>文案：<b>虞景惠</b></p>
      </div>}
    </section>
  </>;
}
