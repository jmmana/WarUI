import type { Waiter } from './backdrop-types.js';
import { getBackdropHost } from './backdrop-host.js';
import type { WarBackdrop } from './war-backdrop.js';
import { eventLog } from './backdrop-lifecycle.js';
import { state } from './backdrop-visibility.js';
import { onHover, onFocusState, onRegister, onLayerKey, onKey, onBaseClick, onPointerDown, onPointerUp, onContentLeave, onContentEnter } from './backdrop-events.js';

/** Private `#` field state of WarBackdrop. */
export interface BackdropInternals {
  hovered: boolean;
  focused: boolean;
  burst: string[];
  changes: string[];
  dialogs: HTMLElement[];
  restoreInert: (() => void) | undefined;
  statusTimers: Record<string, number | undefined>;
  lastProgressAt: number;
  lastAnnounced: string;
  busyHost: Element | undefined;
  release: (() => void) | undefined;
  origin: Element | null;
  hoverTimer: number | undefined;
  swipeStart: { x: number; y: number; } | undefined;
  wanted: boolean;
  timer: number | undefined;
  minTimer: number | undefined;
  shownAt: number;
  lastPosition: number;
  waiters: Waiter[];
  positioned: { element: HTMLElement; previous: string; } | undefined;
  requestedImage: string | undefined;
  eventLog: string[];
  onHover: (event: Event) => void;
  onFocusState: (event: Event) => void;
  onRegister: (event: Event) => void;
  onLayerKey: (event: KeyboardEvent) => void;
  onKey: (event: KeyboardEvent) => void;
  onBaseClick: (event: MouseEvent) => void;
  onPointerDown: (event: PointerEvent) => void;
  onPointerUp: (event: PointerEvent) => void;
  onContentLeave: (event: PointerEvent) => void;
  onContentEnter: () => void;
}

const INTERNALS = new WeakMap<object, BackdropInternals>();

/** Returns the private state of one element, creating it on first use. */
export function getBackdropInternals(element: object): BackdropInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createBackdropInternals(element);
    INTERNALS.set(element, state);
  }
  return state;
}

/** Creates a subset of private fields for WarBackdrop. */
function createBackdropStatePart(element: object) {
  return {
    hovered: false,
    focused: false,
    burst: [],
    changes: [],
    dialogs: [],
    restoreInert: undefined,
    statusTimers: {},
    lastProgressAt: 0,
    lastAnnounced: '',
    busyHost: undefined,
    release: undefined,
    origin: null,
    hoverTimer: undefined,
    swipeStart: undefined,
    wanted: false,
    timer: undefined,
    minTimer: undefined,
    shownAt: 0,
    lastPosition: 0,
    waiters: [],
    positioned: undefined,
    requestedImage: undefined,
    eventLog: [],
    onHover: (event: Event): void => onHover(getBackdropHost(element as WarBackdrop), event),
    onFocusState: (event: Event): void => onFocusState(getBackdropHost(element as WarBackdrop), event),
  };
}
/** Creates a subset of private fields for WarBackdrop. */
function createBackdropRuntimeState(element: object) {
  return {
    onRegister: (event: Event): void => onRegister(getBackdropHost(element as WarBackdrop), event),
    onLayerKey: (event: KeyboardEvent): void => onLayerKey(getBackdropHost(element as WarBackdrop), event),
    onKey: (event: KeyboardEvent): void => onKey(getBackdropHost(element as WarBackdrop), event),
    onBaseClick: (event: MouseEvent): void => onBaseClick(getBackdropHost(element as WarBackdrop), event),
    onPointerDown: (event: PointerEvent): void => onPointerDown(getBackdropHost(element as WarBackdrop), event),
    onPointerUp: (event: PointerEvent): void => onPointerUp(getBackdropHost(element as WarBackdrop), event),
    onContentLeave: (event: PointerEvent): void => onContentLeave(getBackdropHost(element as WarBackdrop), event),
    onContentEnter: (): void => onContentEnter(getBackdropHost(element as WarBackdrop)),
  };
}

/** Creates the complete private state with the same initial values the fields had. */
function createBackdropInternals(element: object): BackdropInternals {
  return {
    ...createBackdropStatePart(element),
    ...createBackdropRuntimeState(element),
  };
}
