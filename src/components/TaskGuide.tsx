import { createContext, useContext, useId, useRef, useState } from 'react';

type ChapterSettings = {
  speed: number;
  updateSpeed: (speed: number) => void;
  returnToMainMenu: () => void;
};

export const ChapterSettingsContext = createContext<ChapterSettings | null>(null);

type TaskGuideItem = {
  id: string;
  label: string;
  complete: boolean;
  detail?: string;
};

type TaskGuideProps = {
  eyebrow: string;
  title: string;
  description: string;
  items: TaskGuideItem[];
  ready: boolean;
  variant?: 'default' | 'chapter-one';
};

export default function TaskGuide({ eyebrow, title, description, items, ready, variant = 'default' }: TaskGuideProps) {
  const settings = useContext(ChapterSettingsContext);
  const [collapsed, setCollapsed] = useState(false);
  const [showSpeed, setShowSpeed] = useState(false);
  const taskButton = useRef<HTMLButtonElement>(null);
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const boardId = useId();
  const chapterOne = variant === 'chapter-one';
  const expanded = ready && !collapsed;
  const completed = items.filter((item) => item.complete).length;

  return <div className="chapter-tools">
    <nav className="chapter-dock" aria-label="局内菜单">
      {!chapterOne && <button ref={taskButton} type="button" aria-controls={expanded ? boardId : undefined} aria-expanded={expanded} aria-disabled={!ready} onClick={() => {
        if (ready) setCollapsed(false);
      }}>任务</button>}
      {settings && <button type="button" aria-haspopup="dialog" onClick={() => {
        setShowSpeed(false);
        settingsDialog.current?.showModal();
      }}>设置</button>}
    </nav>
    {expanded && <aside id={boardId} className={`task-guide${chapterOne ? ' task-guide--chapter-one' : ''}`} aria-label={chapterOne ? title : `${eyebrow}：${title}`}>
      {!chapterOne && <header className="task-guide__header">
        <span className="task-guide__eyebrow">{eyebrow}</span>
        <span className="task-guide__count" aria-label={`已完成 ${completed} 项，共 ${items.length} 项`}>{completed} / {items.length}</span>
        <button type="button" className="task-guide__collapse" onClick={() => {
          setCollapsed(true);
          taskButton.current?.focus();
        }}>收起</button>
      </header>}
      <h2 className="task-guide__title">{title}</h2>
      <p className="task-guide__description">{description}</p>
      <ul className="task-guide__steps" aria-label="任务进度">
        {items.map((item) => <li className="task-guide__step" data-complete={item.complete} key={item.id}>
          <i aria-hidden="true">{item.complete ? '✓' : ''}</i>
          <b>{item.label}</b>
          <em>{item.detail ?? (item.complete ? '已完成' : '待调查')}</em>
        </li>)}
      </ul>
    </aside>}
    {settings && <dialog className="chapter-settings" ref={settingsDialog} aria-label="局内设置" onKeyDown={(event) => event.stopPropagation()}>
      <div className="chapter-settings__stack">
        {showSpeed ? <label className="chapter-settings__speed">
          <span>移动速度 <output>{settings.speed}</output></span>
          <input type="range" min={120} max={360} step={10} value={settings.speed} onChange={(event) => settings.updateSpeed(event.currentTarget.valueAsNumber)}/>
        </label> : <button type="button" className="chapter-settings__paper" onClick={() => setShowSpeed(true)}>移动速度</button>}
        <button type="button" className="chapter-settings__paper" onClick={() => settingsDialog.current?.close()}>返回游戏</button>
        <button type="button" className="chapter-settings__paper" onClick={() => {
          settingsDialog.current?.close();
          settings.returnToMainMenu();
        }}>返回主菜单</button>
      </div>
    </dialog>}
  </div>;
}
