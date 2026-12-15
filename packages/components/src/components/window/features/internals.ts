import type { WarWindowBounds, WarWindowGuide } from '../window-geometry.js';
import type { WarWindow, WarWindowCause } from '../war-window.js';

/**
 * Members of WarWindow shared with its feature modules.
 */
export interface WindowInternals {
  readonly shown: boolean;
  readonly safeSrc: string;
  readonly rtl: boolean;
  readonly reducedMotion: boolean;
  frameLoading: boolean;
  frameError: boolean;
  asking: boolean;
  answer: ((discard: boolean) => void) | null;
  previewBox: WarWindowBounds | null;
  guides: WarWindowGuide[];
  text(key: string): string;
  origin(): { x: number; y: number };
  area(): WarWindowBounds;
  groupMembers(): WarWindow[];
  button(name: string, label: string, glyph: string, run: () => void): unknown;
  scheduleFrame(run: () => void): void;
  setBounds(next: Partial<WarWindowBounds>, cause?: WarWindowCause): boolean;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  requestUpdate(): void;
}
