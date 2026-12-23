import type { WarSliderDebugState } from './slider-model.js';

export type WarSliderTestFramework =
  | 'vanilla'
  | 'react'
  | 'angular'
  | 'vue'
  | 'blazor';


export interface WarSliderTestableElement extends HTMLElement {
  value?: number | string | Date | null;
  defaultValue?: number | string | Date | null;
  min?: number | string | Date | null;
  max?: number | string | Date | null;
  step?: number | null;
  label?: string;
  disabled?: boolean;
  readOnly?: boolean;
  floating?: boolean;
  popoverOpen?: boolean;
  stops?: readonly (string | number | Record<string, unknown>)[] | null;
  marks?: readonly (number | { value: number | string | Date; label?: string })[] | null;
  adapter?: {
    fromModel: (model: unknown) => number | string | Date | null | undefined;
    toModel: (value: number | string | Date, previousModel?: unknown) => unknown;
  } | null;
  model?: unknown;
  updateComplete: Promise<boolean>;
  getValue(): number | string | Date;
  getRawValue(): number;
  getState(): WarSliderDebugState;
  getPortalRoot?(): ShadowRoot | null;
  openPopover?(): void;
  closePopover?(restoreFocus?: boolean): void;
  reset?(): void;
}


export interface DragWarSliderOptions {
  /** Number of intermediate pointermove steps (default 4). */
  steps?: number;
  /** Pointer ID to dispatch (default 1). */
  pointerId?: number;
  /** Assert `role="slider"` and `aria-valuenow` match after drag (default true). */
  verifyA11y?: boolean;
}


export interface PressWarSliderKeyOptions {
  shiftKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  repeat?: number;
  verifyA11y?: boolean;
}
