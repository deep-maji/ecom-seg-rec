import { Minus, Plus } from "lucide-react";

export default function QuantitySelector({ label, value, onChange }) {
  return (
    <div
      className="input-group input-group-sm w-auto"
      role="group"
      aria-label={`${label} quantity`}
    >
      <button
        type="button"
        className="btn btn-outline-secondary"
        aria-label={`Decrease ${label} quantity`}
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <Minus size={14} />
      </button>
      <span
        className="input-group-text justify-content-center"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className="btn btn-outline-secondary"
        aria-label={`Increase ${label} quantity`}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
