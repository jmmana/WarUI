import type { WarElement } from '../../base/war-element.js';
import type { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarCountdownDirection, WarCountdownState } from './countdown-types.js';
import type { WarCountdown } from './war-countdown.js';

/** Every private member the chain classes of the countdown share. */
export interface CountdownHostInternals {
  renderValue: (ms: number, direction: WarCountdownDirection) => unknown;
  serverOffset: number;
  startedAt: number | undefined;
  shift: number;
  pausedAt: number | undefined;
  lastSeconds: number | undefined;
  activeIndex: number;
  peakMs: number;
  fired: Set<string>;
  pendingTargetEvent: boolean;
  way: () => WarCountdownDirection;
  clockNow: () => number;
  anchor: (now: number) => number | undefined;
  activeInstant: number | undefined;
  usesStart: () => boolean;
  remainingMs: number;
  elapsedMs: number;
  current: WarCountdownState;
  phase: "waiting" | "early" | "live" | undefined;
  note: (text: string) => void;
  announce: (direction: WarCountdownDirection, previous: WarCountdownState) => void;
  arm: () => void;
  readonly i18n: LocalizeController;
  burst: string[];
  burstTimer: number | undefined;
  announcement: string;
  startTimer: number | undefined;
  lastSnapshot: string;
  refresh: () => void;
  clearRun: () => void;
  evaluate: () => void;
  needsStart: () => boolean;
  begin: () => void;
  t: (key: string, values?: Record<string, string | number> | undefined) => string;
  changeLog: string[];
  fireThresholds: (before: number | undefined, seconds: number, direction: WarCountdownDirection) => void;
  timer: number | undefined;
  manualClock: () => boolean;
  intervalMs: () => number;
  settle: () => void;
  hintOpen: boolean;
  hiddenPause: boolean;
  stopTimer: () => void;
  lastActivity: number;
  hadFocus: boolean;
  persistLoaded: object | undefined;
  syncPersist: () => void;
  scheduleStart: () => void;
  channel: BroadcastChannel | undefined;
  observer: IntersectionObserver | undefined;
  captureServerOffset: () => void;
}

/** The element with its private members visible to the base classes. */
export type CountdownHost = Pick<WarCountdown, keyof WarCountdown> & CountdownHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getCountdownHost(element: WarElement): CountdownHost {
  return element as unknown as CountdownHost;
}
