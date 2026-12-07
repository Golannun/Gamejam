import { useUiText } from "../language";
import { createContext, useContext, useId, useRef, useState } from 'react';

type ChapterSettings = {
  returnToMainMenu: () => void;
};

export const ChapterSettingsContext = createContext<ChapterSettings | null>(null);

export function ChapterSettingsDock() {
  const t = useUiText();
  const settings = useContext(ChapterSettingsContext);
  const settingsDialog = useRef<HTMLDialogElement>(null);

  if (!settings) return null;

  return <div className="chapter-tools">
    <nav className="chapter-dock" aria-label={t("局内菜单")}>
      <button type="button" aria-haspopup="dialog" onClick={() => {
        settingsDialog.current?.showModal();
      }}>{t("设置")}</button>
    </nav>
    <dialog className="chapter-settings" ref={settingsDialog} aria-label={t("局内设置")} onKeyDown={(event) => event.stopPropagation()}>
      <div className="chapter-settings__stack">
        <button type="button" className="chapter-settings__paper" onClick={() => settingsDialog.current?.close()}>{t("返回游戏")}</button>
        <button type="button" className="chapter-settings__paper" onClick={() => {
          settingsDialog.current?.close();
          settings.returnToMainMenu();
        }}>{t("返回主菜单")}</button>
      </div>
    </dialog>
  </div>;
}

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
  hint?: string;
  items: TaskGuideItem[];
  ready: boolean;
  variant?: 'default' | 'chapter-one';
  className?: string;
};

export default function TaskGuide({ eyebrow, title, description, hint, items, ready, variant = 'default', className = '' }: TaskGuideProps) {
  const t = useUiText();
  const settings = useContext(ChapterSettingsContext);
  const [collapsed, setCollapsed] = useState(false);
  const taskButton = useRef<HTMLButtonElement>(null);
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const boardId = useId();
  const chapterOne = variant === 'chapter-one';
  const expanded = ready && !collapsed;
  const completed = items.filter((item) => item.complete).length;

  return <div className={`chapter-tools${className ? ` ${className}` : ''}`}>
    <nav className="chapter-dock" aria-label={t("局内菜单")}>
      {!chapterOne && <button ref={taskButton} type="button" aria-controls={expanded ? boardId : undefined} aria-expanded={expanded} aria-disabled={!ready} onClick={() => {
        if (ready) setCollapsed(false);
      }}>{t("任务")}</button>}
      {settings && <button type="button" aria-haspopup="dialog" onClick={() => {
        settingsDialog.current?.showModal();
      }}>{t("设置")}</button>}
    </nav>
    {expanded && <aside id={boardId} className={`task-guide${chapterOne ? ' task-guide--chapter-one' : ''}`} aria-label={chapterOne ? title : `${t(eyebrow)}：${t(title)}`}>
      {!chapterOne && <header className="task-guide__header">
        <span className="task-guide__eyebrow">{t(eyebrow)}</span>
        <span className="task-guide__count" aria-label={`已完成 ${completed} 项，共 ${items.length} 项`}>{completed} / {items.length}</span>
        <button type="button" className="task-guide__collapse" onClick={() => {
          setCollapsed(true);
          taskButton.current?.focus();
        }}>{t("收起")}</button>
      </header>}
      <h2 className="task-guide__title">{t(title)}</h2>
      <p className="task-guide__description">{t(description)}</p>
      <ul className="task-guide__steps" aria-label={t("任务进度")}>
        {items.map((item) => <li className="task-guide__step" data-complete={item.complete} key={item.id}>
          <i aria-hidden="true">{item.complete ? '✓' : ''}</i>
          <b>{t(item.label)}</b>
          <em>{t(item.detail ?? (item.complete ? '已完成' : '待调查'))}</em>
        </li>)}
      </ul>
      {hint && <p className="task-guide__hint">{t(hint)}</p>}
    </aside>}
    {settings && <dialog className="chapter-settings" ref={settingsDialog} aria-label={t("局内设置")} onKeyDown={(event) => event.stopPropagation()}>
      <div className="chapter-settings__stack">
        <button type="button" className="chapter-settings__paper" onClick={() => settingsDialog.current?.close()}>{t("返回游戏")}</button>
        <button type="button" className="chapter-settings__paper" onClick={() => {
          settingsDialog.current?.close();
          settings.returnToMainMenu();
        }}>{t("返回主菜单")}</button>
      </div>
    </dialog>}
  </div>;
}
