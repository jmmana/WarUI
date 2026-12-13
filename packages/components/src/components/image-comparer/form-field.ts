/** Connects the divider position to a form library or a state store. */
import type { WarImageComparer } from './war-image-comparer.js';

export interface WarImageComparerField {
  readonly value: number;
  /** Sets the value from outside; it never calls `onChange`. */
  setValue(percent: number): void;
  reset(): void;
  readonly dirty: boolean;
  disconnect(): void;
}

export function connectImageComparerField(
  comparer: WarImageComparer,
  handlers: { onChange?: (percent: number) => void; onBlur?: () => void } = {},
): WarImageComparerField {
  let quiet = false;
  let dirty = false;
  const initial = comparer.position;
  const change = (event: Event) => {
    const detail = (event as CustomEvent<{ cause?: string }>).detail;
    if (quiet || detail?.cause === 'api') return;
    dirty = true;
    handlers.onChange?.(comparer.position);
  };
  const blur = () => handlers.onBlur?.();
  comparer.addEventListener('war-change', change);
  comparer.addEventListener('focusout', blur);
  const set = (percent: number) => {
    quiet = true;
    comparer.setPosition(percent, 'api');
    quiet = false;
  };
  return {
    get value() {
      return comparer.position;
    },
    get dirty() {
      return dirty;
    },
    setValue: set,
    reset() {
      set(initial);
      dirty = false;
    },
    disconnect() {
      comparer.removeEventListener('war-change', change);
      comparer.removeEventListener('focusout', blur);
    },
  };
}
