import type { WarModal } from './war-modal.js';
import type { PropertyValues } from 'lit';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarModalReason } from './modal-types.js';
import { WarModalDismissed } from './modal-constants.js';

/** Private and protected members of WarModal used by the split modules. */
export interface ModalInternals {
  restorer: FocusRestoreController;
  trap: FocusTrapController;
  unlock: (() => void) | undefined;
  pressedBackdrop: boolean;
  shownModal: boolean;
  home: Comment | undefined;
  routed: boolean;
  left: number;
  ticking: number | undefined;
  held: boolean;
  shift: { x: number; y: number; };
  box: { width: number; height: number; } | undefined;
  narrow: boolean;
  handled: WeakSet<Event>;
  opened: boolean;
  paused: boolean;
  renders: number;
  renderTime: number;
  observer: ResizeObserver | undefined;
  log: { type: string; at: number; }[];
  discarding: boolean;
  typed: string;
  zoom: number;
  loaded: { value: unknown; } | undefined;
  failure: unknown;
  framed: boolean;
  never: boolean;
  stats: { opens: number; closes: Record<string, number>; };
  errors: { field: HTMLElement; message: string; }[];
  cue: boolean;
  tip: string;
  changes: string[];
  inerted: Element[];
  live: LiveRegionController;
  alerts: LiveRegionController;
  waiting: { resolve: (value: string) => void; reject: (error: WarModalDismissed) => void; }[];
  store(name: string, value?: string | null): string | null;
  announce(open: boolean, reason: WarModalReason, returnValue: string): void;
  settle(reason: WarModalReason, returnValue: string): void;
  dismiss(reason: WarModalReason, returnValue?: string): void;
  finishDismiss(reason: WarModalReason, returnValue: string): void;
  readonly passive: boolean;
  readonly dialog: HTMLDialogElement | null;
  stops(): HTMLElement[];
  willUpdate(changed: PropertyValues): void;
  applySurfaceStyle(): void;
  surfaceNames: string[];
  updated(changed: PropertyValues): void;
  showDialog(): void;
  lockPage(): () => void;
  hideDialog(): void;
  makeInert(): void;
  onHistory: () => void;
  onViewport: (update?: boolean | Event) => void;
  startTimer(): void;
  stopTimer(): void;
  hold(value: boolean): void;
  note(change: string): void;
  now(): number;
  fail(error: unknown): void;
  onMessage: (event: MessageEvent) => void;
  confirmDismiss(reason: WarModalReason, returnValue: string): Promise<void>;
  confirmed(): boolean;
  onKeyDown: (event: KeyboardEvent) => void;
  rove(event: KeyboardEvent): boolean;
  onInvalid: (event: Event) => void;
  onFocusIn: (event: Event) => void;
  onInput: (event: Event) => void;
  onCancel: (event: Event) => void;
  onNativeClose: () => void;
  onPointer: (event: Event) => void;
  onPointerDown: (event: Event) => void;
  onBackdropClick: (event: Event) => void;
  onSubmit: (event: Event) => void;
  onAction: (event: Event) => void;
  text(key: string, values?: Record<string, string | number>): string;
  renderHeader(): import("lit").TemplateResult<1>;
  renderBody(): unknown;
  renderFooter(): import("lit").TemplateResult<1>;
  showTip(value: string): void;
  surfaceStyle(): Record<string, string>;
  renderPanel(full: boolean | undefined): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarModal as the split modules see it: public members plus ModalInternals. */
export type ModalHost = Pick<WarModal, keyof WarModal> & ModalInternals;

/** Gives the split modules typed access to the element's private members. */
export function getModalHost(element: object): ModalHost {
  return element as unknown as ModalHost;
}
