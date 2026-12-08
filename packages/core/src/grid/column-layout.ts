/** Headless column layout: widths, order, pinning, visibility, header groups and state. */
export type LayoutPin = 'left' | 'right' | null;
export type LayoutSource =
  | 'pointer'
  | 'keyboard'
  | 'api'
  | 'chooser'
  | 'menu'
  | 'autosize'
  | 'responsive';
export type LayoutResizeMode = 'grow' | 'neighbour' | 'distribute';

export interface LayoutColumn {
  id: string;
  header: string;
  width: number;
  minWidth?: number;
  maxWidth?: number;
  flex?: number;
  hidden?: boolean;
  pinned?: LayoutPin;
  lockPosition?: 'left' | 'right' | boolean;
  lockVisible?: boolean;
  lockPinned?: boolean;
  resizable?: boolean;
  suppressFit?: boolean;
  /** Higher numbers are hidden first when space runs out. 0 or none: never. */
  priority?: number;
  tags?: readonly string[];
  group?: string;
  showWhen?: 'open' | 'closed' | 'always';
  widthSource?: 'definition' | 'auto' | 'user';
}

export interface LayoutEvent {
  readonly type:
    | 'resized'
    | 'moved'
    | 'pinned'
    | 'visible'
    | 'group'
    | 'structure'
    | 'renamed'
    | 'overflow';
  readonly columns: readonly string[];
  readonly source: LayoutSource;
  readonly finished: boolean;
}

export interface ColumnLayoutOptions {
  readonly columns: readonly LayoutColumn[];
  readonly resizeMode?: LayoutResizeMode;
  readonly direction?: 'ltr' | 'rtl';
  /** Pinned columns may use at most this share of the viewport. */
  readonly maxPinnedRatio?: number;
  readonly viewport?: number;
  readonly onEvent?: (event: LayoutEvent) => void;
}

export interface LayoutGroupSpan {
  readonly group: string | undefined;
  readonly width: number;
  readonly columns: readonly string[];
}

const MIN = 48;
const clampWidth = (column: LayoutColumn, width: number) =>
  Math.round(
    Math.min(
      column.maxWidth ?? Infinity,
      Math.max(column.minWidth ?? MIN, width),
    ),
  );

/** Width needed by the measured text lengths, optionally ignoring outliers. */
export function measureColumnWidth(
  lengths: readonly number[],
  options: {
    charWidth?: number;
    padding?: number;
    outlierFactor?: number;
  } = {},
): number {
  const { charWidth = 8, padding = 28, outlierFactor } = options;
  let list = [...lengths].sort((a, b) => a - b);
  if (outlierFactor !== undefined && list.length > 2) {
    const median = list[Math.floor(list.length / 2)] as number;
    list = list.filter((value) => value <= median * outlierFactor);
  }
  return (list.at(-1) ?? 0) * charWidth + padding;
}

/** Resolves `120px`, `25%`, `2fr` and `minmax(a, b)` tracks against a container width. */
export function resolveTrackWidths(
  tracks: readonly string[],
  container: number,
): number[] {
  const parsed = tracks.map((track) => {
    const range = /^minmax\(\s*(\d+)px\s*,\s*(.+?)\s*\)$/.exec(track);
    const min = range ? Number(range[1]) : 0;
    const value = range ? (range[2] as string) : track.trim();
    const match = /^(\d+(?:\.\d+)?)(px|%|fr)$/.exec(value);
    if (!match) throw new RangeError(`Invalid track width "${track}"`);
    return {
      min,
      amount: Number(match[1]),
      unit: match[2] as 'px' | '%' | 'fr',
    };
  });
  const fixed = parsed.map((t) =>
    t.unit === 'px'
      ? t.amount
      : t.unit === '%'
        ? (container * t.amount) / 100
        : 0,
  );
  const free = Math.max(0, container - fixed.reduce((a, b) => a + b, 0));
  const fr = parsed.reduce(
    (sum, t) => sum + (t.unit === 'fr' ? t.amount : 0),
    0,
  );
  return parsed.map((t, i) =>
    Math.round(
      Math.max(
        t.min,
        t.unit === 'fr' ? (free * t.amount) / fr : (fixed[i] as number),
      ),
    ),
  );
}

export function createColumnLayout(options: ColumnLayoutOptions) {
  const initial = options.columns.map((c) => ({ ...c }));
  let list: LayoutColumn[] = initial.map((c) => ({ pinned: null, ...c }));
  let resizeMode = options.resizeMode ?? 'grow';
  let direction = options.direction ?? 'ltr';
  let viewport = options.viewport ?? 800;
  const closed = new Set<string>();
  const autoHidden = new Set<string>();
  const pinOrder: string[] = [];
  const listeners = new Set<(event: LayoutEvent) => void>();
  if (options.onEvent) listeners.add(options.onEvent);

  const emit = (
    type: LayoutEvent['type'],
    columns: readonly string[],
    source: LayoutSource,
    finished = true,
  ) => {
    for (const listener of listeners)
      listener({ type, columns, source, finished });
  };
  const get = (id: string): LayoutColumn => {
    const column = list.find((c) => c.id === id);
    if (!column) throw new RangeError(`Unknown column "${id}"`);
    return column;
  };
  const shown = (c: LayoutColumn) => {
    if (c.hidden || autoHidden.has(c.id)) return false;
    if (!c.group) return true;
    const when = c.showWhen ?? 'always';
    return when === 'always' || (when === 'closed') === closed.has(c.group);
  };
  const rank = (c: LayoutColumn) =>
    c.pinned === 'left' ? 0 : c.pinned === 'right' ? 2 : 1;
  const visible = () => list.filter(shown).sort((a, b) => rank(a) - rank(b));
  const total = () => visible().reduce((sum, c) => sum + c.width, 0);
  const setWidth = (c: LayoutColumn, width: number, from: 'auto' | 'user') => {
    c.width = clampWidth(c, width);
    c.widthSource = from;
    delete c.flex;
  };

  const resize = (
    id: string,
    width: number,
    source: LayoutSource = 'api',
    finished = true,
  ) => {
    const column = get(id);
    if (column.resizable === false && source !== 'api') return column.width;
    const before = column.width;
    setWidth(column, width, 'user');
    let delta = column.width - before;
    const changed = [id];
    if (resizeMode !== 'grow' && delta !== 0) {
      const order = visible();
      const after = order.slice(order.indexOf(column) + 1);
      const targets = resizeMode === 'neighbour' ? after.slice(0, 1) : after;
      const sum = targets.reduce((a, c) => a + c.width, 0);
      let taken = 0;
      for (const target of targets) {
        const old = target.width;
        setWidth(target, old - (delta * old) / sum, 'user');
        taken += old - target.width;
        changed.push(target.id);
      }
      // Neighbours at their limits cap the resize so the total stays put.
      if (targets.length && taken !== delta)
        setWidth(column, before + taken, 'user');
      delta = column.width - before;
    }
    emit('resized', changed, source, finished);
    return column.width;
  };

  const move = (id: string, toIndex: number, source: LayoutSource = 'api') => {
    const column = get(id);
    if (column.lockPosition && source !== 'api') return false;
    const target = Math.max(0, Math.min(list.length - 1, toIndex));
    const from = list.indexOf(column);
    if (from === target) return false;
    const occupant = list[target] as LayoutColumn;
    if (source !== 'api') {
      if (occupant.lockPosition || rank(occupant) !== rank(column))
        return false;
      if (column.group !== occupant.group) return false;
    }
    list.splice(from, 1);
    list.splice(target, 0, column);
    emit('moved', [id], source);
    return true;
  };

  const pin = (
    id: string,
    side: LayoutPin | 'start' | 'end',
    source: LayoutSource = 'api',
  ) => {
    const column = get(id);
    if (column.lockPinned && source !== 'api') return false;
    const physical: LayoutPin =
      side === 'start'
        ? direction === 'rtl'
          ? 'right'
          : 'left'
        : side === 'end'
          ? direction === 'rtl'
            ? 'left'
            : 'right'
          : side;
    column.pinned = physical;
    const at = pinOrder.indexOf(id);
    if (at >= 0) pinOrder.splice(at, 1);
    if (physical) pinOrder.push(id);
    emit('pinned', [id], source);
    const ratio = options.maxPinnedRatio;
    const pinnedWidth = () =>
      visible().reduce((sum, c) => sum + (c.pinned ? c.width : 0), 0);
    while (
      ratio !== undefined &&
      pinOrder.length &&
      pinnedWidth() > viewport * ratio
    ) {
      const last = pinOrder.pop() as string;
      get(last).pinned = null;
      emit('overflow', [last], source);
    }
    return true;
  };

  const setVisible = (
    ids: readonly string[],
    on: boolean,
    source: LayoutSource = 'api',
  ) => {
    const changed = ids.filter((id) => {
      const column = get(id);
      if (column.lockVisible && source !== 'api') return false;
      if (!column.hidden === on) return false;
      column.hidden = !on;
      return true;
    });
    if (changed.length) emit('visible', changed, source);
    return changed;
  };

  /** Shares the space left by fixed columns among flex columns, honouring limits. */
  const applyFlex = (width = viewport) => {
    let pending = visible().filter((c) => c.flex);
    let free =
      width - visible().reduce((sum, c) => sum + (c.flex ? 0 : c.width), 0);
    while (pending.length) {
      const parts = pending.reduce((sum, c) => sum + (c.flex as number), 0);
      const limited = pending.find((c) => {
        const share = (free * (c.flex as number)) / parts;
        return clampWidth(c, share) !== Math.round(share);
      });
      if (!limited) {
        for (const c of pending)
          c.width = Math.round((free * (c.flex as number)) / parts);
        break;
      }
      limited.width = clampWidth(
        limited,
        (free * (limited.flex as number)) / parts,
      );
      free -= limited.width;
      pending = pending.filter((c) => c !== limited);
    }
    emit(
      'resized',
      visible()
        .filter((c) => c.flex)
        .map((c) => c.id),
      'api',
    );
  };

  /** Scales columns so their sum equals the viewport. */
  const fit = (width = viewport) => {
    let pending = visible().filter((c) => !c.suppressFit);
    let free =
      width -
      visible().reduce((sum, c) => sum + (c.suppressFit ? c.width : 0), 0);
    const ids = pending.map((c) => c.id);
    while (pending.length) {
      const sum = pending.reduce((a, c) => a + c.width, 0);
      const scale = free / sum;
      const limited = pending.find(
        (c) => clampWidth(c, c.width * scale) !== Math.round(c.width * scale),
      );
      if (!limited) {
        let used = 0;
        pending.forEach((c, i) => {
          c.width =
            i === pending.length - 1
              ? Math.round(free - used)
              : Math.round(c.width * scale);
          used += c.width;
          delete c.flex;
        });
        break;
      }
      limited.width = clampWidth(limited, limited.width * scale);
      free -= limited.width;
      pending = pending.filter((c) => c !== limited);
    }
    emit('resized', ids, 'api');
  };

  const autosize = (
    ids: readonly string[],
    widthFor: (id: string) => number,
  ) => {
    for (const id of ids) setWidth(get(id), widthFor(id), 'auto');
    emit('resized', ids, 'autosize');
  };

  const groupSpans = (): LayoutGroupSpan[] => {
    const spans: {
      group: string | undefined;
      width: number;
      columns: string[];
    }[] = [];
    for (const c of visible()) {
      const last = spans.at(-1);
      if (last && c.group && last.group === c.group) {
        last.width += c.width;
        last.columns.push(c.id);
      } else spans.push({ group: c.group, width: c.width, columns: [c.id] });
    }
    return spans;
  };

  const setGroupOpen = (group: string, open: boolean) => {
    if (open) closed.delete(group);
    else closed.add(group);
    emit(
      'group',
      list.filter((c) => c.group === group).map((c) => c.id),
      'api',
    );
  };

  const moveGroup = (group: string, offset: 1 | -1) => {
    const blocks: LayoutColumn[][] = [];
    for (const c of list) {
      const last = blocks.at(-1);
      if (last && c.group && last[0]?.group === c.group) last.push(c);
      else blocks.push([c]);
    }
    const from = blocks.findIndex((b) => b[0]?.group === group);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= blocks.length) return false;
    blocks.splice(to, 0, ...blocks.splice(from, 1));
    list = blocks.flat();
    emit(
      'moved',
      list.filter((c) => c.group === group).map((c) => c.id),
      'pointer',
    );
    return true;
  };

  const resizeGroup = (group: string, width: number) => {
    const members = visible().filter((c) => c.group === group);
    const sum = members.reduce((a, c) => a + c.width, 0);
    for (const c of members) setWidth(c, (width * c.width) / sum, 'user');
    emit(
      'resized',
      members.map((c) => c.id),
      'pointer',
    );
  };

  /** Hides the highest priority numbers until the minimum widths fit. */
  const applyResponsive = (width: number) => {
    const before = [...autoHidden].join();
    autoHidden.clear();
    const candidates = visible()
      .filter((c) => c.priority)
      .sort((a, b) => (b.priority as number) - (a.priority as number));
    const needed = () =>
      visible().reduce((sum, c) => sum + (c.minWidth ?? c.width), 0);
    for (const c of candidates) {
      if (needed() <= width) break;
      autoHidden.add(c.id);
    }
    if (before !== [...autoHidden].join())
      emit('visible', [...autoHidden], 'responsive');
    return [...autoHidden];
  };

  const getState = () =>
    list.map((c) => ({
      id: c.id,
      width: c.width,
      hidden: !!c.hidden,
      pinned: c.pinned ?? null,
      ...(c.flex ? { flex: c.flex } : {}),
    }));

  /** Applies partial state; unknown ids are ignored. */
  const applyState = (
    state: readonly (Partial<LayoutColumn> & { id: string })[],
    settings: { applyOrder?: boolean } = {},
  ) => {
    const known = state.filter((s) => list.some((c) => c.id === s.id));
    for (const patch of known) {
      const column = get(patch.id);
      Object.assign(column, patch);
      column.width = clampWidth(column, column.width);
    }
    if (settings.applyOrder) {
      const ordered = known.map((s) => get(s.id));
      list = [...ordered, ...list.filter((c) => !ordered.includes(c))];
    }
    emit(
      'structure',
      known.map((s) => s.id),
      'api',
    );
  };

  return {
    get: (id: string): Readonly<LayoutColumn> => get(id),
    all: (): readonly LayoutColumn[] => list,
    visible: (): readonly LayoutColumn[] => visible(),
    total,
    resize,
    resetWidth(id: string) {
      const column = get(id);
      const original = initial.find((c) => c.id === id);
      column.width = original?.width ?? column.width;
      column.widthSource = 'definition';
      emit('resized', [id], 'api');
    },
    /** Remeasures every column the user has not sized by hand. */
    remeasure(widthFor: (id: string) => number) {
      autosize(
        list.filter((c) => c.widthSource !== 'user').map((c) => c.id),
        widthFor,
      );
    },
    keyboardResize(id: string, key: 'ArrowLeft' | 'ArrowRight', large = false) {
      const step =
        (large ? 50 : 10) *
        (key === 'ArrowRight' ? 1 : -1) *
        (direction === 'rtl' ? -1 : 1);
      return resize(id, get(id).width + step, 'keyboard');
    },
    keyboardMove(id: string, key: 'ArrowLeft' | 'ArrowRight') {
      const step =
        (key === 'ArrowRight' ? 1 : -1) * (direction === 'rtl' ? -1 : 1);
      return move(id, list.indexOf(get(id)) + step, 'keyboard');
    },
    move,
    pin,
    setVisible,
    applyFlex,
    fit,
    autosize,
    groupSpans,
    setGroupOpen,
    isGroupOpen: (group: string) => !closed.has(group),
    moveGroup,
    resizeGroup,
    applyResponsive,
    autoHidden: (): readonly string[] => [...autoHidden],
    /** Hidden columns next to each other form one run, placed before `before`. */
    hiddenRuns() {
      const runs: { before: string | undefined; ids: string[] }[] = [];
      let open: string[] = [];
      for (const c of list) {
        if (!shown(c)) open.push(c.id);
        else if (open.length) {
          runs.push({ before: c.id, ids: open });
          open = [];
        }
      }
      if (open.length) runs.push({ before: undefined, ids: open });
      return runs;
    },
    insert(column: LayoutColumn, index = list.length) {
      if (list.some((c) => c.id === column.id))
        throw new RangeError(`Duplicate column "${column.id}"`);
      list.splice(index, 0, { pinned: null, ...column });
      emit('structure', [column.id], 'api');
    },
    remove(id: string) {
      const column = get(id);
      if (column.lockVisible) return false;
      list = list.filter((c) => c !== column);
      emit('structure', [id], 'api');
      return true;
    },
    rename(id: string, header: string) {
      const next = header.trim();
      if (!next || next === get(id).header) return false;
      get(id).header = next;
      emit('renamed', [id], 'api');
      return true;
    },
    getState,
    applyState,
    reset() {
      list = initial.map((c) => ({ pinned: null, ...c }));
      closed.clear();
      autoHidden.clear();
      pinOrder.length = 0;
      emit(
        'structure',
        list.map((c) => c.id),
        'api',
      );
    },
    /** Search ignores case and diacritics. */
    chooserItems(search = '') {
      const plain = (text: string) =>
        text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
      return list.filter((c) => plain(c.header).includes(plain(search)));
    },
    chooserSections(order: readonly string[], untagged = 'Other') {
      return [...order, untagged].map((tag) => ({
        tag,
        columns: list.filter((c) =>
          tag === untagged
            ? !c.tags?.some((t) => order.includes(t))
            : c.tags?.includes(tag),
        ),
      }));
    },
    menuItems(id: string) {
      const c = get(id);
      return [
        { id: 'pinLeft', label: 'Pin left', disabled: !!c.lockPinned },
        { id: 'pinRight', label: 'Pin right', disabled: !!c.lockPinned },
        { id: 'unpin', label: 'Unpin', disabled: !!c.lockPinned || !c.pinned },
        {
          id: 'autosize',
          label: 'Autosize this column',
          disabled: c.resizable === false,
        },
        { id: 'autosizeAll', label: 'Autosize all', disabled: false },
        { id: 'hide', label: 'Hide column', disabled: !!c.lockVisible },
        { id: 'choose', label: 'Choose columns', disabled: false },
        { id: 'reset', label: 'Reset columns', disabled: false },
      ];
    },
    setViewport(width: number) {
      viewport = width;
    },
    setResizeMode(next: LayoutResizeMode) {
      resizeMode = next;
    },
    setDirection(next: 'ltr' | 'rtl') {
      direction = next;
    },
    subscribe(listener: (event: LayoutEvent) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export type ColumnLayout = ReturnType<typeof createColumnLayout>;
