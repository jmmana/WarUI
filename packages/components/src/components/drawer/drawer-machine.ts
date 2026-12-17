export type WarDrawerMachineState = 'closed' | 'opening' | 'open' | 'closing';
export type WarDrawerMachineEvent =
  'OPEN' | 'CLOSE' | 'TOGGLE' | 'TRANSITION_END';

export interface WarDrawerMachineSnapshot {
  state: WarDrawerMachineState;
  /** True after a CLOSE that a guard rejected; cleared by the next accepted event. */
  blocked: boolean;
}

export interface WarDrawerMachine {
  send(event: WarDrawerMachineEvent): WarDrawerMachineSnapshot;
  getSnapshot(): WarDrawerMachineSnapshot;
  subscribe(listener: (snapshot: WarDrawerMachineSnapshot) => void): () => void;
}

/**
 * The lifecycle of a drawer as an explicit state machine. `OPEN` and `CLOSE`
 * start a transition, `TRANSITION_END` finishes it, and `TOGGLE` picks the
 * right one. With `transitionDuration` above zero the transition ends on its
 * own after that many milliseconds. `canClose` can veto a close.
 */
/** Applies one drawer machine event and returns the resulting snapshot. */
function applyMachineEvent(
  event: WarDrawerMachineEvent,
  snapshot: WarDrawerMachineSnapshot,
  canClose: (() => boolean) | undefined,
  set: (next: WarDrawerMachineSnapshot) => WarDrawerMachineSnapshot,
  finishLater: () => void,
): WarDrawerMachineSnapshot {
  const { state } = snapshot;
  const action =
    event === 'TOGGLE'
      ? state === 'closed' || state === 'closing'
        ? 'OPEN'
        : 'CLOSE'
      : event;
  if (action === 'OPEN' && (state === 'closed' || state === 'closing')) {
    const next = set({ state: 'opening', blocked: false });
    finishLater();
    return next;
  }
  if (action === 'CLOSE' && (state === 'open' || state === 'opening')) {
    if (canClose && !canClose()) return set({ state, blocked: true });
    const next = set({ state: 'closing', blocked: false });
    finishLater();
    return next;
  }
  if (action === 'TRANSITION_END') {
    if (state === 'opening') return set({ state: 'open', blocked: false });
    if (state === 'closing') return set({ state: 'closed', blocked: false });
  }
  return snapshot;
}

export function createDrawerMachine(
  options: {
    transitionDuration?: number;
    canClose?: () => boolean;
    onStateChange?: (snapshot: WarDrawerMachineSnapshot) => void;
  } = {},
): WarDrawerMachine {
  let snapshot: WarDrawerMachineSnapshot = { state: 'closed', blocked: false };
  const listeners = new Set<(value: WarDrawerMachineSnapshot) => void>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const set = (next: WarDrawerMachineSnapshot): WarDrawerMachineSnapshot => {
    snapshot = next;
    options.onStateChange?.(snapshot);
    for (const listener of [...listeners]) listener(snapshot);
    return snapshot;
  };
  const finishLater = (): void => {
    clearTimeout(timer);
    const ms = options.transitionDuration ?? 0;
    if (ms > 0) timer = setTimeout(() => machine.send('TRANSITION_END'), ms);
  };

  const machine: WarDrawerMachine = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    send: (event) => applyMachineEvent(event, snapshot, options.canClose, set, finishLater),
  };
  return machine;
}

export interface WarDrawerHeadlessOptions {
  id?: string;
  modal?: boolean;
  closeOnEscape?: boolean;
  transitionDuration?: number;
  canClose?: () => boolean;
}

export interface WarDrawerHeadless {
  readonly state: WarDrawerMachineSnapshot;
  readonly isOpen: boolean;
  open(): void;
  close(): void;
  toggle(): void;
  subscribe: WarDrawerMachine['subscribe'];
  getTriggerProps(): Record<string, unknown>;
  getContentProps(): Record<string, unknown>;
  getTitleProps(): Record<string, unknown>;
  getDescriptionProps(): Record<string, unknown>;
  getCloseProps(): Record<string, unknown>;
  getBackdropProps(): Record<string, unknown>;
}

let counter = 0;

/**
 * Headless drawer: state and the attributes and handlers each part needs, with
 * no markup or styles. Spread the props of each getter onto your own elements.
 */
/** Builds ARIA and event prop getters for each headless drawer part. */
function createDrawerPartGetters(id: string, options: WarDrawerHeadlessOptions, machine: WarDrawerMachine, isOpen: () => boolean) {
  return {
    getTriggerProps: () => ({
      'aria-haspopup': 'dialog',
      'aria-expanded': String(isOpen()),
      'aria-controls': id,
      onclick: () => machine.send('TOGGLE'),
    }),
    getContentProps: () => ({
      id,
      role: 'dialog',
      'aria-modal': String(options.modal ?? true),
      'aria-labelledby': `${id}-title`,
      'aria-describedby': `${id}-description`,
      'data-state': machine.getSnapshot().state,
      hidden: machine.getSnapshot().state === 'closed',
      onkeydown: (event: { key: string }) => {
        if (event.key === 'Escape' && (options.closeOnEscape ?? true))
          machine.send('CLOSE');
      },
    }),
    getTitleProps: () => ({ id: `${id}-title` }),
    getDescriptionProps: () => ({ id: `${id}-description` }),
    getCloseProps: () => ({
      type: 'button',
      'aria-label': 'Close',
      onclick: () => machine.send('CLOSE'),
    }),
    getBackdropProps: () => ({
      'aria-hidden': 'true',
      'data-state': machine.getSnapshot().state,
      hidden: machine.getSnapshot().state === 'closed',
      onclick: () => machine.send('CLOSE'),
    }),
  };
}

export function createDrawer(
  options: WarDrawerHeadlessOptions = {},
): WarDrawerHeadless {
  counter += 1;
  const id = options.id ?? `war-drawer-${counter}`;
  const machine = createDrawerMachine(options);
  const isOpen = (): boolean => {
    const { state } = machine.getSnapshot();
    return state === 'open' || state === 'opening';
  };
  return {
    get state() {
      return machine.getSnapshot();
    },
    get isOpen() {
      return isOpen();
    },
    open: () => void machine.send('OPEN'),
    close: () => void machine.send('CLOSE'),
    toggle: () => void machine.send('TOGGLE'),
    subscribe: (listener) => machine.subscribe(listener),
    ...createDrawerPartGetters(id, options, machine, isOpen),
  };
}
