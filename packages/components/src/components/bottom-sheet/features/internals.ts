import type {
  WarBottomSheetDetent,
  WarBottomSheetOutcome,
  WarBottomSheetReason,
  WarBottomSheetState,
} from '../war-bottom-sheet.js';

export interface SheetGesture {
  pointer: number;
  type: 'mouse' | 'touch' | 'pen';
  x: number;
  y: number;
  from: number;
  getHeight: number;
  mode: 'pending' | 'vertical' | 'horizontal';
  origin: 'handle' | 'body';
  path: HTMLElement[];
  samples: { time: number; height: number }[];
}

/**
 * Members of WarBottomSheet shared with its feature modules.
 * Features cast the host: `host as unknown as BottomSheetInternals`.
 */
export interface BottomSheetInternals {
  readonly surface: HTMLElement | null;
  readonly body: HTMLElement | null;
  readonly hostSize: { width: number; height: number };
  readonly direction: 'ltr' | 'rtl';
  readonly isReducedMotion: boolean;
  readonly canDragDismiss: boolean;
  isTarget: boolean;
  phase: WarBottomSheetState;
  resolved: WarBottomSheetDetent[];
  lastHeight: number;
  gesture: SheetGesture | null;
  edge: { pointer: number; y: number; travel: number } | null;
  isExpired: boolean;
  confirming: WarBottomSheetReason | null;
  anchor: { element: Element; top: number } | null;
  pushed: { element: HTMLElement; padding: string } | null;
  sessionCleanups: (() => void)[];
  getText(key: string): string;
  applyRest(restore: boolean): void;
  applyProposeSnap(detent: WarBottomSheetDetent): void;
  handleValue(
    next: boolean,
    reason: WarBottomSheetReason,
    source: 'method' | 'prop' | 'user',
  ): Promise<WarBottomSheetOutcome>;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  requestUpdate(): void;
}
