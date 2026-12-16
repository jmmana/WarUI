/** TREE-A14-F08: framework cell renderer lifecycle and recycling. */
/**
 * Framework-native cell renderers (A14-F08). A column may carry a renderer
 * with mount, update and unmount functions, which is how React, Angular, Vue
 * and Svelte adapters put their own components into cells. The grid calls
 * mount when a cell is drawn, update when its context changes and unmount
 * when virtualisation removes it. With recycling on, an unmounted component
 * goes to a pool and is updated and reused instead of being created again.
 */
import { noChange } from 'lit';
import { AsyncDirective, directive } from 'lit/async-directive.js';
import type { TreeCellContext } from '../tree-columns.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

export interface TreeCellRenderer<I = unknown> {
  /** Creates the component inside `element` and returns its instance. */
  mount(element: HTMLElement, context: TreeCellContext): I;
  update?(instance: I, context: TreeCellContext): void;
  unmount(instance: I, element: HTMLElement): void;
}

export interface TreeRendererProps {
  rendererRecycling?: boolean;
  /** Pooled components kept when recycling; default 100. */
  rendererPoolSize?: number;
}

interface Entry {
  renderer: TreeCellRenderer;
  element: HTMLElement;
  instance: unknown;
}

export class TreeRenderers {
  private readonly pool = new Map<TreeCellRenderer, Entry[]>();
  private readonly live = new Set<Entry>();
  created = 0;
  recycled = 0;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): TreeRendererProps {
    return this.grid;
  }

  /** Components currently in cells. */
  get mountedCount(): number {
    return this.live.size;
  }
  get pooledCount(): number {
    let n = 0;
    for (const list of this.pool.values()) n += list.length;
    return n;
  }

  acquire(renderer: TreeCellRenderer, context: TreeCellContext): Entry {
    const pooled = this.pool.get(renderer)?.pop();
    if (pooled) {
      this.recycled++;
      renderer.update?.(pooled.instance, context);
      this.live.add(pooled);
      return pooled;
    }
    const element = document.createElement('span');
    element.className = 'fw-slot';
    const entry: Entry = {
      renderer,
      element,
      instance: renderer.mount(element, context),
    };
    this.created++;
    this.live.add(entry);
    return entry;
  }

  release(entry: Entry): void {
    if (!this.live.delete(entry)) return;
    if (this.g.rendererRecycling) {
      const list = this.pool.get(entry.renderer) ?? [];
      if (list.length < (this.g.rendererPoolSize ?? 100)) {
        list.push(entry);
        this.pool.set(entry.renderer, list);
        return;
      }
    }
    entry.renderer.unmount(entry.instance, entry.element);
    entry.element.remove();
  }

  /** Unmounts everything, including pooled components. */
  dispose(): void {
    for (const entry of [...this.live]) {
      this.live.delete(entry);
      entry.renderer.unmount(entry.instance, entry.element);
      entry.element.remove();
    }
    for (const list of this.pool.values())
      for (const entry of list) {
        entry.renderer.unmount(entry.instance, entry.element);
        entry.element.remove();
      }
    this.pool.clear();
  }

  /** The lit value to put in a cell for a column renderer. */
  slot(renderer: TreeCellRenderer, context: TreeCellContext) {
    return rendererSlot(this, renderer, context);
  }
}

class RendererSlot extends AsyncDirective {
  private entry: Entry | undefined;
  private host: TreeRenderers | undefined;
  private renderer: TreeCellRenderer | undefined;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  override render(..._args: unknown[]): unknown {
    return noChange;
  }

  override update(
    _part: unknown,
    [host, renderer, context]: [
      TreeRenderers,
      TreeCellRenderer,
      TreeCellContext,
    ],
  ): unknown {
    this.host = host;
    this.renderer = renderer;
    if (!this.entry) this.entry = host.acquire(renderer, context);
    else renderer.update?.(this.entry.instance, context);
    return this.entry.element;
  }

  protected override disconnected(): void {
    if (this.entry && this.host) this.host.release(this.entry);
    this.entry = undefined;
  }

  protected override reconnected(): void {
    // lit re-renders the part right after reconnecting; update() re-acquires.
    void this.renderer;
  }
}

const rendererSlot = directive(RendererSlot);

const instances = new WeakMap<WarTreeGrid, TreeRenderers>();

export function get(host: WarTreeGrid): TreeRenderers {
  let renderers = instances.get(host);
  if (!renderers) {
    renderers = new TreeRenderers(host);
    instances.set(host, renderers);
  }
  return renderers;
}
