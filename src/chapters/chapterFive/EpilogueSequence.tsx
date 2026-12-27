import { useCallback, useEffect, useState } from 'react';
import { asset } from '../../assetUrls';
import './epilogue.css';

const shots = [
  { image: './chapter-five/epilogue-master-wide.png', text: '最终，只有一人得以带着记忆转世，另外两人饮下孟婆汤，忘却前尘。', className: 'wide' },
  { image: './chapter-five/epilogue-master-bridge.png', text: '爱欲、生欲、毁灭欲，爱别离、怨憎会、求不得。人，或许便是在生与死之间摆渡的容器。', className: 'split' },
  { image: './chapter-five/epilogue-master-bridge.png', text: '铭记从来并非因为不朽，遗忘也从来不代表虚无。', className: 'detail' },
  { image: './chapter-five/epilogue-master-return.png', text: '或许这终究只是我的选择吧。', className: 'portrait' },
  { image: './chapter-five/epilogue-master-return.png', text: '总归是了结了……时间还早，在下一批魂灵到来之前，该去找新的熬汤的原料了。', className: 'return' },
  { image: './chapter-five/epilogue-master-wide.png', text: '有人带着执念走向来世，有人在遗忘中重新开始。', className: 'final' },
  { image: './chapter-five/epilogue-master-bridge.png', text: '无人真正逃脱真正的因果。', className: 'final' },
];

export default function EpilogueSequence({ onComplete }: { onComplete: () => void }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const next = useCallback(() => {
    if (index >= shots.length - 1) { onComplete(); return; }
    setVisible(false);
    window.setTimeout(() => { setIndex((value) => value + 1); setVisible(true); }, 420);
  }, [index, onComplete]);
  useEffect(() => { const enter = window.setTimeout(() => setVisible(true), 80); const timer = window.setTimeout(next, index === shots.length - 1 ? 9000 : 6500); return () => { clearTimeout(enter); clearTimeout(timer); }; }, [index, next]);
  const shot = shots[index];
  return <section className={`epilogue ${visible ? 'is-visible' : ''}`} onClick={next} aria-label="尾声">
    <div className={`epilogue-shot ${shot.className}`}><img src={asset(shot.image)} alt="" draggable={false}/><div className="epilogue-grain"/></div>
    <p className="epilogue-narration">{shot.text}</p>
    {index === shots.length - 1 && <div className="epilogue-title"><strong>忘川·争渡</strong><small>故事至此，尚未终结。</small></div>}
    <span className="epilogue-hint">点击继续</span>
  </section>;
}
