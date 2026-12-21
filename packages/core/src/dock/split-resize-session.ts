import { DockLayoutError } from './document-area.js';
import { type PaneConstraint, dragSplitter } from './split-drag.js';
import { snapToPoints, snapToIncrement } from './split-resize-policy.js';

// ---------------------------------------------------------------- session

export interface ResizeEventDetail {
  source: 'pointer' | 'keyboard' | 'api';
  splitterId: string;
  sizesBefore: number[];
  sizesAfter: number[];
}


export interface BeforeResizeEvent {
  proposedSizes: number[];
  defaultPrevented: boolean;
  preventDefault(): void;
  setSizes(sizes: number[]): void;
}


export interface ResizeSessionOptions {
  sizes: number[];
  constraints?: PaneConstraint[];
  mode?: 'live' | 'ghost';
  overflow?: 'stop' | 'push';
  splitterId?: string;
  snapPoints?: number[];
  snapThreshold?: number;
  snapIncrement?: number;
  beforeResize?: (event: BeforeResizeEvent) => void;
}


type SessionEvents = {
  resizeStart: ResizeEventDetail;
  resize: ResizeEventDetail;
  resizeEnd: ResizeEventDetail;
  resizeRejected: ResizeEventDetail;
  snap: { position: number };
};


type SessionListeners = {
  [K in keyof SessionEvents]: Set<(d: SessionEvents[K]) => void>;
};

/** Creates the listener sets and the emitter of a resize session. */
function createSessionEmitter() {
  const listeners: SessionListeners = {
    resizeStart: new Set(),
    resize: new Set(),
    resizeEnd: new Set(),
    resizeRejected: new Set(),
    snap: new Set(),
  };
  const emit = <K extends keyof SessionEvents>(
    k: K,
    d: SessionEvents[K],
  ): void => listeners[k].forEach((fn) => fn(d));
  return { listeners, emit };
}

/** Builds the detail payload of a resize event. */
function createResizeDetail(
  splitterId: string,
  committed: number[],
  after: number[],
): ResizeEventDetail {
  return {
    source: 'pointer',
    splitterId,
    sizesBefore: [...committed],
    sizesAfter: [...after],
  };
}

/** Adds a session listener and returns its unsubscribe function. */
function subscribeSession<K extends keyof SessionEvents>(
  listeners: SessionListeners,
  type: K,
  fn: (d: SessionEvents[K]) => void,
): () => void {
  listeners[type].add(fn);
  return () => void listeners[type].delete(fn);
}

/** Creates the `on` method bound to a session's listener sets. */
function createSessionSubscriber(listeners: SessionListeners) {
  return <K extends keyof SessionEvents>(
    type: K,
    fn: (d: SessionEvents[K]) => void,
  ): (() => void) => subscribeSession(listeners, type, fn);
}

/** Builds the cancellable event passed to the beforeResize hook. */
function createBeforeResizeEvent(proposed: number[]): BeforeResizeEvent {
  return {
    proposedSizes: proposed,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    setSizes(s) {
      this.proposedSizes = s;
    },
  };
}

/** Applies snapping to a delta and drags the splitter to the proposed sizes. */
function computeProposedSizes(
  options: ResizeSessionOptions,
  startSizes: number[],
  active: number,
  delta: number,
  emit: ReturnType<typeof createSessionEmitter>['emit'],
): number[] {
  const { constraints = [] } = options;
  let d = delta;
  const pos0 = startSizes.slice(0, active + 1).reduce((a, b) => a + b, 0);
  let pos = pos0 + d;
  if (options.snapPoints) {
    const s = snapToPoints(
      pos,
      options.snapPoints,
      options.snapThreshold ?? 0.02,
    );
    if (s.snappedTo !== null) emit('snap', { position: s.snappedTo });
    pos = s.position;
  }
  if (options.snapIncrement) pos = snapToIncrement(pos, options.snapIncrement);
  d = pos - pos0;
  return dragSplitter(
    startSizes,
    active,
    d,
    constraints,
    options.overflow ? { overflow: options.overflow } : {},
  );
}


export function createResizeSession(options: ResizeSessionOptions) {
  const { mode = 'live', splitterId = 'splitter' } = options;
  let committed = [...options.sizes];
  let preview = [...options.sizes];
  let startSizes = [...options.sizes];
  let active = -1;
  const { listeners, emit } = createSessionEmitter();
  const detail = (after: number[]) =>
    createResizeDetail(splitterId, committed, after);

  return {
    start(index: number): void {
      active = index;
      startSizes = [...committed];
      preview = [...committed];
      emit('resizeStart', detail(committed));
    },
    /** `delta` is the total movement since start() in size fractions. */
    move(delta: number): number[] {
      if (active < 0) throw new DockLayoutError('Call start() before move()');
      const proposed = computeProposedSizes(
        options,
        startSizes,
        active,
        delta,
        emit,
      );
      const ev = createBeforeResizeEvent(proposed);
      options.beforeResize?.(ev);
      if (ev.defaultPrevented) {
        emit('resizeRejected', detail(ev.proposedSizes));
        return mode === 'live' ? committed : preview;
      }
      preview = ev.proposedSizes;
      if (mode === 'live') committed = [...preview];
      emit('resize', detail(preview));
      return [...preview];
    },
    end(): number[] {
      if (active < 0) return committed;
      if (mode === 'ghost') committed = [...preview];
      emit('resizeEnd', detail(committed));
      active = -1;
      return [...committed];
    },
    getSizes: () => [...committed],
    getPreview: () => [...preview],
    on: createSessionSubscriber(listeners),
  };
}
