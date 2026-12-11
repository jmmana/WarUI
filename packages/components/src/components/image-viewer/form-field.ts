/** Connects the shown image to a form library or a state store. */
import type { WarImageViewer } from './war-image-viewer.js';

export interface WarImageViewerField {
  /** The current value: the index of the shown image. */
  readonly value: number;
  /** Sets the value from outside; this never calls `onChange`, so it cannot loop. */
  setValue(index: number): void;
  /** Back to the first image; pristine again. */
  reset(): void;
  /** True once the user, not the host, changed the value. */
  readonly dirty: boolean;
  disconnect(): void;
}

export function connectImageViewerField(
  viewer: WarImageViewer,
  handlers: { onChange?: (index: number) => void; onBlur?: () => void } = {},
): WarImageViewerField {
  let quiet = false;
  let dirty = false;
  const change = () => {
    if (quiet) return;
    dirty = true;
    handlers.onChange?.(viewer.index);
  };
  const blur = () => handlers.onBlur?.();
  viewer.addEventListener('war-change', change);
  viewer.addEventListener('focusout', blur);
  const set = (index: number) => {
    quiet = true;
    viewer.go(index);
    quiet = false;
  };
  return {
    get value() {
      return viewer.index;
    },
    get dirty() {
      return dirty;
    },
    setValue: set,
    reset() {
      set(0);
      dirty = false;
    },
    disconnect() {
      viewer.removeEventListener('war-change', change);
      viewer.removeEventListener('focusout', blur);
    },
  };
}
