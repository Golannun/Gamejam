export default function DialogueAdvanceLayer({
  onAdvance,
  locked = false,
  hint = '点击继续',
}: {
  onAdvance: () => void;
  locked?: boolean;
  hint?: string;
}) {
  return <button
    className={`dialogue-advance-layer${locked ? ' is-locked' : ''}`}
    type="button"
    disabled={locked}
    aria-label={hint}
    onClick={onAdvance}
  >
    <span>{hint}</span>
  </button>;
}
