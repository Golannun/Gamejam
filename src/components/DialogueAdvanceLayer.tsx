import { useUiText } from "../language";
export default function DialogueAdvanceLayer({
  onAdvance,
  locked = false,
  hint = '点击继续',
}: {
  onAdvance: () => void;
  locked?: boolean;
  hint?: string;
}) {
  const t = useUiText();
  return <button
    className={`dialogue-advance-layer${locked ? ' is-locked' : ''}`}
    type="button"
    disabled={locked}
    aria-label={t(hint)}
    onClick={onAdvance}
  >
    <span>{t(hint)}</span>
  </button>;
}
