import type { WarModalReason } from '../war-modal.js';

/**
 * Members of WarModal that stay private to applications but are shared with
 * its feature modules. Features cast the host: `host as unknown as ModalInternals`.
 */
export interface ModalInternals {
  readonly dialog: HTMLDialogElement | null;
  readonly direction: 'ltr' | 'rtl';
  readonly passive: boolean;
  unlock?: () => void;
  home?: Comment;
  routed: boolean;
  left: number;
  ticking?: ReturnType<typeof setInterval>;
  held: boolean;
  paused: boolean;
  shift: { x: number; y: number };
  box?: { width: number; height: number };
  narrow: boolean;
  observer?: ResizeObserver;
  discarding: boolean;
  typed: string;
  zoom: number;
  loaded: { value: unknown } | undefined;
  failure: unknown;
  framed: boolean;
  never: boolean;
  errors: { field: HTMLElement; message: string }[];
  tip: string;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  text(key: string, values?: Record<string, string | number>): string;
  say(message: string): void;
  dismiss(reason: WarModalReason, returnValue?: string): void;
  finishDismiss(reason: WarModalReason, returnValue: string): void;
  activate(value: string): void;
  fail(error: unknown): void;
  store(name: string, value?: string | null): string | null;
  now(): number;
  requestUpdate(): void;
  moveBy(x: number, y: number): void;
  resizeBy(width: number, height: number): void;
  resetPosition(): void;
  showMedia(index: number): void;
  next(): boolean;
  back(): void;
  extend(milliseconds?: number): void;
  retry(): Promise<void>;
  measure(width: number): void;
  showTip(value: string): void;
  confirmed(): boolean;
}
