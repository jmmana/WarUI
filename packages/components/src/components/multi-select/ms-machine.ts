export type MultiSelectMachineState = 'idle' | 'focused' | 'open' | 'loading';

export type MultiSelectMachineEvent =
  | 'FOCUS'
  | 'BLUR'
  | 'OPEN'
  | 'CLOSE'
  | 'TYPE'
  | 'SELECT'
  | 'LOAD_OK'
  | 'LOAD_FAIL';

export interface MultiSelectMachineContext {
  selected: number;
  query: string;
  error: boolean;
  maxSelected: number;
}

export interface MultiSelectTransition {
  from: MultiSelectMachineState;
  event: MultiSelectMachineEvent;
  to: MultiSelectMachineState;
  at: number;
}

export interface MultiSelectMachineExtension {
  guards?: Record<
    string,
    (ctx: MultiSelectMachineContext, event: MultiSelectMachineEvent) => boolean
  >;
  actions?: Record<
    string,
    (ctx: MultiSelectMachineContext, event: MultiSelectMachineEvent) => void
  >;
  /** Event to action names run after the transition. */
  on?: Partial<Record<MultiSelectMachineEvent, readonly string[]>>;
  /** Event to a guard name; when it returns false the event is ignored. */
  guard?: Partial<Record<MultiSelectMachineEvent, string>>;
}

const MACHINE_TABLE: Record<
  MultiSelectMachineState,
  Partial<Record<MultiSelectMachineEvent, MultiSelectMachineState>>
> = {
  idle: { FOCUS: 'focused' },
  focused: { BLUR: 'idle', OPEN: 'open', TYPE: 'open' },
  open: { CLOSE: 'focused', BLUR: 'idle', TYPE: 'loading', SELECT: 'open' },
  loading: {
    LOAD_OK: 'open',
    LOAD_FAIL: 'open',
    CLOSE: 'focused',
    BLUR: 'idle',
  },
};

/** Mutable state shared by the functions of one headless machine. */
interface MultiSelectMachineStore {
  state: MultiSelectMachineState;
  readonly context: MultiSelectMachineContext;
  readonly log: MultiSelectTransition[];
  readonly watchers: Set<(t: MultiSelectTransition) => void>;
  readonly extensions: MultiSelectMachineExtension[];
  readonly views: Set<() => void>;
}

/** Creates the empty store of a headless machine. */
function createMachineStore(config: { maxSelected?: number }): MultiSelectMachineStore {
  return {
    state: 'idle',
    context: {
      selected: 0,
      query: '',
      error: false,
      maxSelected: config.maxSelected ?? Infinity,
    },
    log: [],
    watchers: new Set(),
    extensions: [],
    views: new Set(),
  };
}

/** Applies the extension guards, the table transition and the actions for one event. */
function sendMachineEvent(
  store: MultiSelectMachineStore,
  event: MultiSelectMachineEvent,
): MultiSelectMachineState {
  const { context, log, watchers, extensions, views } = store;
  for (const x of extensions) {
    const g = x.guard?.[event];
    if (g && x.guards?.[g] && !x.guards[g](context, event)) return store.state;
  }
  if (event === 'SELECT' && context.selected >= context.maxSelected)
    return store.state;
  const to = MACHINE_TABLE[store.state][event];
  if (!to) return store.state;
  const from = store.state;
  if (event === 'SELECT') context.selected++;
  if (event === 'TYPE') context.query += 'x';
  if (event === 'LOAD_FAIL') context.error = true;
  if (event === 'LOAD_OK') context.error = false;
  store.state = to;
  for (const x of extensions)
    for (const name of x.on?.[event] ?? [])
      x.actions?.[name]?.(context, event);
  const t = { from, event, to: store.state, at: log.length };
  log.push(t);
  watchers.forEach((w) => w(t));
  views.forEach((v) => v());
  return store.state;
}

/** Headless state machine behind the field; usable without any UI. */
export function createMultiSelectMachine(
  config: { maxSelected?: number } = {},
) {
  const store = createMachineStore(config);
  const machine = {
    states: Object.keys(MACHINE_TABLE) as MultiSelectMachineState[],
    events: [
      'FOCUS',
      'BLUR',
      'OPEN',
      'CLOSE',
      'TYPE',
      'SELECT',
      'LOAD_OK',
      'LOAD_FAIL',
    ] as MultiSelectMachineEvent[],
    send: (event: MultiSelectMachineEvent): MultiSelectMachineState =>
      sendMachineEvent(store, event),
    getSnapshot: () => ({ state: store.state, context: { ...store.context } }),
    inspect(cb: (t: MultiSelectTransition) => void): () => void {
      store.watchers.add(cb);
      return () => void store.watchers.delete(cb);
    },
    extend(ext: MultiSelectMachineExtension): void {
      store.extensions.push(ext);
    },
    connect(view: () => void): () => void {
      store.views.add(view);
      return () => void store.views.delete(view);
    },
    get log(): readonly MultiSelectTransition[] {
      return store.log;
    },
  };
  return machine;
}

/** Headless machine returned by createMultiSelectMachine. */
export type MultiSelectMachine = ReturnType<typeof createMultiSelectMachine>;
