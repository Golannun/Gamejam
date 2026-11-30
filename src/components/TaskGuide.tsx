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
  variant?: 'default' | 'chapter-one';
};

export default function TaskGuide({ eyebrow, title, description, items, variant = 'default' }: TaskGuideProps) {
  const completed = items.filter((item) => item.complete).length;

  return <aside className={`task-guide${variant === 'chapter-one' ? ' task-guide--chapter-one' : ''}`} aria-label={`${eyebrow}：${title}`}>
    <header className="task-guide__header">
      <span className="task-guide__eyebrow">{eyebrow}</span>
      <span className="task-guide__count" aria-label={`已完成 ${completed} 项，共 ${items.length} 项`}>
        {completed} / {items.length}
      </span>
    </header>
    <strong className="task-guide__title">{title}</strong>
    <p className="task-guide__description">{description}</p>
    <div className="task-guide__steps" role="list" aria-label="调查进度">
      {items.map((item) => <span className="task-guide__step" data-complete={item.complete} role="listitem" key={item.id}>
        <i aria-hidden="true"/>
        <span>
          <b>{item.label}</b>
          <em>{item.detail ?? (item.complete ? '已完成' : '待调查')}</em>
        </span>
      </span>)}
    </div>
  </aside>;
}
