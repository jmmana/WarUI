import type { Waiter } from './backdrop-types.js';
import { getBackdropHost } from './backdrop-host.js';
import type { WarBackdrop } from './war-backdrop.js';
import './backdrop-lifecycle.js';
import './backdrop-visibility.js';
import { handleHover, handleFocusState, handleRegister, handleLayerKey, handleKey, handleBaseClick, handlePointerDown, handlePointerUp, handleContentLeave, handleContentEnter } from './backdrop-events.js';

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
    onHover: (event: Event): void => handleHover(getBackdropHost(element as WarBackdrop), event),
    onFocusState: (event: Event): void => handleFocusState(getBackdropHost(element as WarBackdrop), event),
  };
}
/** Creates a subset of private fields for WarBackdrop. */
function createBackdropRuntimeState(element: object) {
  return {
    onRegister: (event: Event): void => handleRegister(getBackdropHost(element as WarBackdrop), event),
    onLayerKey: (event: KeyboardEvent): void => handleLayerKey(getBackdropHost(element as WarBackdrop), event),
    onKey: (event: KeyboardEvent): void => handleKey(getBackdropHost(element as WarBackdrop), event),
    onBaseClick: (event: MouseEvent): void => handleBaseClick(getBackdropHost(element as WarBackdrop), event),
    onPointerDown: (event: PointerEvent): void => handlePointerDown(getBackdropHost(element as WarBackdrop), event),
    onPointerUp: (event: PointerEvent): void => handlePointerUp(getBackdropHost(element as WarBackdrop), event),
    onContentLeave: (event: PointerEvent): void => handleContentLeave(getBackdropHost(element as WarBackdrop), event),
    onContentEnter: (): void => handleContentEnter(getBackdropHost(element as WarBackdrop)),
  };
}

/** Creates the complete private state with the same initial values the fields had. */
function createBackdropInternals(element: object): BackdropInternals {
  return {
    ...createBackdropStatePart(element),
    ...createBackdropRuntimeState(element),
  };
}
