import type { WarWindowBounds } from './window-geometry.js';
import { cascadeBounds, tileBounds } from './window-geometry.js';
import type {
  WarWindow,
  WarWindowSnapshot,
  WarWindowTemplate,
} from './war-window.js';

export interface WarWindowWorkspace {
  version: number;
  windows: WarWindowSnapshot[];
}

export interface WarWindowStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const WAR_WINDOW_WORKSPACE_VERSION = 1;

/** `localStorage` when the page allows it; `null` on a server or when blocked. */
export function windowStorage(): WarWindowStorage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readStored<T>(
  key: string,
  storage: WarWindowStorage | null = windowStorage(),
): T | null {
  try {
    const text = storage?.getItem(key);
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

const LAYERS = { background: 100, normal: 1000, top: 5000 } as const;

/**
 * One source of truth for the windows of a page: registry, stacking order,
 * arranging, limits, templates and workspaces. `windows` is the shared instance.
 */
export class WarWindowManager extends EventTarget {
  /** Stacking order, back to front. */
  private stack: WarWindow[] = [];
  private readonly all = new Set<WarWindow>();
  private undoStack: [WarWindow, WarWindowBounds][][] = [];
  private templates = new Map<string, WarWindowTemplate>();
  /** Maximum open windows; 0 means no limit. */
  maxWindows = 0;
  /** What to do when the limit is reached. */
  overflow: 'close-oldest' | 'refuse' = 'close-oldest';
  private opened: WarWindow[] = [];

  register(window: WarWindow): void {
    if (
      window.id &&
      [...this.all].some((other) => other !== window && other.id === window.id)
    )
      console.warn(`WarUI: duplicate war-window id "${window.id}".`);
    this.all.add(window);
    this.changed();
  }

  unregister(window: WarWindow): void {
    this.all.delete(window);
    this.stack = this.stack.filter((other) => other !== window);
    this.opened = this.opened.filter((other) => other !== window);
    this.restack();
    this.changed();
  }

  /** Every connected window, or only the open ones. */
  getWindows(openOnly = false): WarWindow[] {
    return [...this.all].filter((window) => !openOnly || window.open);
  }

  get(id: string): WarWindow | undefined {
    return [...this.all].find((window) => window.id === id);
  }

  /** Open windows, front first: the order a switcher shows. */
  order(): WarWindow[] {
    return [...this.stack].reverse();
  }

  get active(): WarWindow | undefined {
    return this.order().find((window) => window.windowState !== 'minimized');
  }

  /** Returns the open window that already holds a singleton key. */
  existing(window: WarWindow): WarWindow | undefined {
    if (!window.singleton) return undefined;
    return this.stack.find(
      (other) => other !== window && other.singleton === window.singleton,
    );
  }

  /** Called before a window opens; false when the limit refuses it. */
  admit(window: WarWindow): boolean {
    if (this.maxWindows < 1 || this.opened.includes(window)) return true;
    if (this.opened.length < this.maxWindows) return true;
    if (this.overflow === 'refuse') return false;
    const victim = this.opened.find((other) => !other.pinned);
    if (!victim) return false;
    this.opened = this.opened.filter((other) => other !== victim);
    void victim.close('limit');
    return true;
  }

  shown(window: WarWindow): void {
    if (!this.opened.includes(window)) this.opened.push(window);
    this.front(window);
  }

  hidden(window: WarWindow): void {
    this.stack = this.stack.filter((other) => other !== window);
    this.opened = this.opened.filter((other) => other !== window);
    window.setActive(false);
    this.restack();
    this.changed();
  }

  front(window: WarWindow): void {
    this.stack = [...this.stack.filter((other) => other !== window), window];
    // Children stay above their parent.
    for (const child of this.children(window))
      if (this.stack.includes(child))
        this.stack = [...this.stack.filter((o) => o !== child), child];
    this.restack();
    this.changed();
  }

  back(window: WarWindow): void {
    if (!this.stack.includes(window)) return;
    this.stack = [window, ...this.stack.filter((other) => other !== window)];
    this.restack();
    this.changed();
  }

  /** Moves one step forward (`1`) or backward (`-1`). */
  step(window: WarWindow, by: 1 | -1): void {
    const from = this.stack.indexOf(window);
    const to = from + by;
    const other = this.stack[to];
    if (from < 0 || !other) return;
    this.stack[to] = window;
    this.stack[from] = other;
    this.restack();
    this.changed();
  }

  children(parent: WarWindow): WarWindow[] {
    if (!parent.id) return [];
    return [...this.all].filter((window) => window.parentId === parent.id);
  }

  private layerOf(window: WarWindow): number {
    if (window.alwaysOnTop) return LAYERS.top;
    return LAYERS[window.layer] ?? LAYERS.normal;
  }

  private restack(): void {
    const sorted = [...this.stack].sort(
      (a, b) => this.layerOf(a) - this.layerOf(b),
    );
    const counts = new Map<number, number>();
    for (const window of sorted) {
      const base = this.layerOf(window);
      const index = counts.get(base) ?? 0;
      counts.set(base, index + 1);
      window.setLayerIndex(base + index);
    }
    const active = [...sorted]
      .reverse()
      .find((window) => window.windowState !== 'minimized');
    for (const window of sorted) window.setActive(window === active);
  }

  changed(): void {
    this.dispatchEvent(new Event('change'));
  }

  private arrange(
    layout: (count: number, window: WarWindow) => WarWindowBounds[],
    only?: readonly WarWindow[],
  ): void {
    const targets = [...(only ?? this.stack)].filter(
      (window) => window.open && window.windowState !== 'minimized',
    );
    const first = targets[0];
    if (!first) return;
    this.undoStack.push(targets.map((window) => [window, window.getBounds()]));
    if (this.undoStack.length > 20) this.undoStack.shift();
    const boxes = layout(targets.length, first);
    targets.forEach((window, index) => {
      const box = boxes[index];
      if (!box) return;
      window.restore('programmatic');
      window.setBounds(box);
    });
  }

  tile(only?: readonly WarWindow[]): void {
    this.arrange((count, first) => tileBounds(count, first.area()), only);
  }

  cascade(only?: readonly WarWindow[]): void {
    this.arrange((count, first) => cascadeBounds(count, first.area()), only);
  }

  /** Reverts the last tile or cascade. */
  undoArrange(): boolean {
    const last = this.undoStack.pop();
    if (!last) return false;
    for (const [window, bounds] of last) window.setBounds(bounds);
    return true;
  }

  define(name: string, template: WarWindowTemplate): void {
    this.templates.set(name, template);
  }

  /** Creates (and opens) a window from a template into `container`. */
  create(
    name: string | WarWindowTemplate,
    container: Element = document.body,
  ): WarWindow {
    const template = typeof name === 'string' ? this.templates.get(name) : name;
    if (!template)
      throw new Error(
        `Unknown window template: ${typeof name === 'string' ? name : 'none'}`,
      );
    const element = document.createElement('war-window');
    const { content, ...properties } = template;
    Object.assign(element, properties);
    if (content !== undefined) element.textContent = content;
    element.open = true;
    container.append(element);
    return element;
  }

  /** Closes every window; guarded or dirty ones ask once, together. */
  async closeAll(
    confirm: (dirty: WarWindow[]) => boolean | Promise<boolean> = () => false,
  ): Promise<boolean> {
    const open = this.getWindows(true);
    const dirty = open.filter((window) => window.dirty);
    if (dirty.length && !(await confirm(dirty))) return false;
    for (const window of dirty) window.dirty = false;
    const closed = await Promise.all(open.map((window) => window.close()));
    return closed.every(Boolean);
  }

  saveWorkspace(
    key?: string,
    storage: WarWindowStorage | null = windowStorage(),
  ): WarWindowWorkspace {
    const workspace: WarWindowWorkspace = {
      version: WAR_WINDOW_WORKSPACE_VERSION,
      windows: this.getWindows()
        .filter((window) => window.id)
        .map((window) => window.getState()),
    };
    if (key) storage?.setItem(key, JSON.stringify(workspace));
    return workspace;
  }

  /** Restores a workspace object or stored key; false on a version mismatch. */
  loadWorkspace(
    source: string | WarWindowWorkspace,
    storage: WarWindowStorage | null = windowStorage(),
  ): boolean {
    const workspace =
      typeof source === 'string'
        ? readStored<WarWindowWorkspace>(source, storage)
        : source;
    if (workspace?.version !== WAR_WINDOW_WORKSPACE_VERSION) return false;
    for (const snapshot of workspace.windows)
      this.get(snapshot.id)?.setState(snapshot);
    return true;
  }
}

export const windows = new WarWindowManager();
