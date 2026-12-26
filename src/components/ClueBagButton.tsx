import { useEffect, useState, type CSSProperties } from 'react';
import { asset } from '../assetUrls';
import { useUiText } from '../language';
import './clue-bag.css';

export type ClueBagItem = {
  id: string;
  title: string;
  description?: string;
  note?: string;
};

export type ClueBagMemorySlot = {
  id: string;
  title: string;
  image: string;
  shard: string;
  mask: string;
  placement: 'photo' | 'poster' | 'files';
};

export default function ClueBagButton({
  items,
  open,
  onOpenChange,
  variant = 'list',
  memorySlots = [],
  memoryLabel = '林秀的记忆镜匣',
}: {
  items: ClueBagItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant?: 'list' | 'memory-glass';
  memorySlots?: ClueBagMemorySlot[];
  memoryLabel?: string;
}) {
  const t = useUiText();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const glassMode = variant === 'memory-glass';

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onOpenChange(false);
    };
    window.addEventListener('keydown', closeOnEscape, true);
    return () => window.removeEventListener('keydown', closeOnEscape, true);
  }, [onOpenChange, open]);

  useEffect(() => {
    if (!open) {
      setSelectedId(null);
      setHoveredId(null);
    }
  }, [open]);

  const activeId = hoveredId ?? selectedId;
  const activeItem = items.find((item) => item.id === activeId);

  return <>
    <button
      type="button"
      className="clue-bag-button"
      aria-label={`${t('背包')}，${items.length} ${t('件线索')}`}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => onOpenChange(true)}
    >
      <img src={asset('./ui/clue-bag.png')} alt="" draggable={false}/>
      <b aria-hidden="true">{items.length}</b>
    </button>
    {open && glassMode && <div className="clue-bag-overlay clue-bag-glass-overlay" onMouseDown={() => onOpenChange(false)}>
      <section className={`clue-bag-glass${activeId ? ' has-active' : ''}`} role="dialog" aria-modal="true" aria-label={t(memoryLabel)} onMouseDown={(event) => event.stopPropagation()}>
        <div className="chapter-tools memory-glass-tools">
          <nav className="chapter-dock memory-glass-return" aria-label={t('局内菜单')}>
            <button type="button" onClick={() => onOpenChange(false)}>{t('返回探索')}</button>
          </nav>
        </div>
        <div className="memory-glass-stage">
          {memorySlots.map((slot, index) => {
            const acquired = items.find((item) => item.id === slot.id);
            const shardUrl = new URL(asset(slot.shard), document.baseURI).href;
            const maskUrl = new URL(asset(slot.mask), document.baseURI).href;
            const style = {
              '--memory-shard-image': `url("${shardUrl}")`,
              '--memory-shard-mask': `url("${maskUrl}")`,
              '--memory-shard-delay': `${index * 80}ms`,
            } as CSSProperties;
            if (!acquired) return <div className={`memory-shard is-empty is-${slot.placement}`} key={slot.id} style={style} aria-hidden="true">
              <img className="memory-shard-empty-glass" src={asset(slot.shard)} alt="" draggable={false}/>
            </div>;
            return <button
              type="button"
              className={`memory-shard is-acquired is-${slot.placement}${activeId === slot.id ? ' is-active' : ''}${selectedId === slot.id ? ' is-selected' : ''}`}
              key={slot.id}
              style={style}
              aria-label={`${t('查看记忆碎片')}：${t(acquired.title)}`}
              aria-pressed={selectedId === slot.id}
              onMouseEnter={() => setHoveredId(slot.id)}
              onMouseLeave={() => setHoveredId((current) => current === slot.id ? null : current)}
              onFocus={() => setHoveredId(slot.id)}
              onBlur={() => setHoveredId((current) => current === slot.id ? null : current)}
              onClick={() => setSelectedId((current) => current === slot.id ? null : slot.id)}
            >
              <img className="memory-shard-imprint" src={asset(slot.image)} alt="" draggable={false}/>
              <img className="memory-shard-glass" src={asset(slot.shard)} alt="" draggable={false}/>
              <span className="memory-shard-name">{t(acquired.title)}</span>
            </button>;
          })}
        </div>
        {activeItem && <aside className="memory-glass-info" aria-live="polite">
          <header>
            <small>{t('记忆碎片')}</small>
            <strong>{t(activeItem.title)}</strong>
          </header>
          {activeItem.description && <section>
            <h3>{t('物品描述')}</h3>
            <p>{t(activeItem.description)}</p>
          </section>}
          {activeItem.note && <section>
            <h3>{t('物品说明')}</h3>
            <p>{t(activeItem.note)}</p>
          </section>}
        </aside>}
      </section>
    </div>}
    {open && !glassMode && <div className="clue-bag-overlay" onMouseDown={() => onOpenChange(false)}>
      <section className="clue-bag-panel" role="dialog" aria-modal="true" aria-label={t('随身线索')} onMouseDown={(event) => event.stopPropagation()}>
        <header>
          <div><small>{t('记忆碎片')}</small><h2>{t('随身线索')}</h2></div>
          <button type="button" aria-label={t('关闭')} onClick={() => onOpenChange(false)}>×</button>
        </header>
        {items.length === 0
          ? <p className="clue-bag-empty">{t('背包还是空的。继续调查场景中的物品来收集线索。')}</p>
          : <div className="clue-bag-list">{items.map((item, index) => <article key={item.id}>
              <b>{String(index + 1).padStart(2, '0')}</b>
              <div><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</div>
            </article>)}</div>}
        <footer><span>{items.length} {t('件线索')}</span><button type="button" onClick={() => onOpenChange(false)}>{t('返回探索')}</button></footer>
      </section>
    </div>}
  </>;
}
