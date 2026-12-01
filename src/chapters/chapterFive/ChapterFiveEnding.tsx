import { useEffect, useRef, useState } from 'react';
import { useUiText } from '../../language';
import EndSeal from '../../components/EndSeal';

const CREDITS_DELAY = 3000;
const CREDITS_HOLD = 3000;

export default function ChapterFiveEnding({ onComplete }: { onComplete: () => void }) {
  const t = useUiText();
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
        <h2>{t("第五章终了")}</h2>
      </div>
      {showCredits && <div className="cfive-credits" aria-label={t("制作人员")} onAnimationEnd={() => setCreditsSettled(true)}>
        <p>{t("程序：")}<b>{t("金宣宇、郭婷婷")}</b></p>
        <p>{t("美术：")}<b>{t("申嘉悦")}</b></p>
        <p>{t("文案：")}<b>{t("虞景惠")}</b></p>
      </div>}
    </section>
  </>;
}
