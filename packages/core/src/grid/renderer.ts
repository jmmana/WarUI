import type { GridCellRenderMode } from './trusted-cell-html.js';
import type { GridSort } from './state.js';

export type RenderCellValue = string | number | boolean | null;

export interface RenderFrame {
  readonly version: number;
  readonly columns: readonly {
    readonly id: string;
    readonly width?: number;
    readonly renderMode?: GridCellRenderMode;
  }[];
  readonly rows: readonly {
    readonly id: string;
    readonly cells: readonly RenderCellValue[];
    readonly selected: boolean;
  }[];
  readonly focusedCell?: { readonly rowId: string; readonly columnId: string };
  readonly scroll: { readonly top: number; readonly left: number };
}

export type Intent =
  | { readonly type: 'sort'; readonly sort: readonly GridSort[] }
  | {
      readonly type: 'filter';
      readonly columnId: string;
      readonly text: string;
    }
  | { readonly type: 'select'; readonly rowIds: readonly string[] }
  | {
      readonly type: 'focus';
      readonly rowId: string;
      readonly columnId: string;
    }
  | { readonly type: 'scroll'; readonly top: number; readonly left: number };

export interface RendererAdapter {
  readonly role: 'grid' | 'treegrid';
  connect?(context: {
    readonly dispatchIntent: (intent: Intent) => void;
    readonly signal: AbortSignal;
  }): void;
  render(frame: RenderFrame, signal: AbortSignal): void | PromiseLike<void>;
  measure?(signal: AbortSignal): void | PromiseLike<void>;
  detach?(): void;
}

interface Entry {
  readonly first: () => Promise<void>;
  readonly measure: () => Promise<void>;
  readonly send: (frame: RenderFrame) => void;
  readonly release: () => void;
}

/** @internal */
export function createRenderers(
  getFrame: () => RenderFrame,
  dispatch: (intent: Intent) => void,
  report: (error: unknown) => void,
) {
  const entries = new Map<RendererAdapter, Entry>();

  return {
    get size() {
      return entries.size;
    },
    add(renderer: RendererAdapter): Entry {
      if (entries.has(renderer))
        throw new Error('The renderer is already attached.');
      const controller = new AbortController();
      const signal = controller.signal;
      let queued: RenderFrame | undefined;
      let running = false;
      let started = false;
      const release = () => {
        if (!entries.delete(renderer)) return;
        queued = undefined;
        controller.abort();
        try {
          renderer.detach?.();
        } catch (error) {
          report(error);
        }
      };
      const drain = async (initial?: RenderFrame): Promise<void> => {
        running = true;
        try {
          if (initial) await renderer.render(initial, signal);
          while (queued && !signal.aborted) {
            const frame = queued;
            queued = undefined;
            try {
              await renderer.render(frame, signal);
            } catch (error) {
              report(error);
            }
          }
        } finally {
          running = false;
        }
      };
      const entry: Entry = {
        first() {
          started = true;
          queued = undefined;
          return drain(getFrame());
        },
        measure: async () => {
          if (!signal.aborted) await renderer.measure?.(signal);
        },
        send(frame) {
          if (signal.aborted) return;
          queued = frame;
          if (started && !running) void drain().catch(report);
        },
        release,
      };
      entries.set(renderer, entry);
      try {
        renderer.connect?.({
          signal,
          dispatchIntent: (intent) => {
            if (!signal.aborted) dispatch(intent);
          },
        });
      } catch (error) {
        release();
        throw error;
      }
      return entry;
    },
    remove(renderer: RendererAdapter): boolean {
      const entry = entries.get(renderer);
      if (!entry) return false;
      entry.release();
      return true;
    },
    update(): void {
      if (!entries.size) return;
      let frame: RenderFrame;
      try {
        frame = getFrame();
      } catch (error) {
        report(error);
        return;
      }
      for (const entry of [...entries.values()]) entry.send(frame);
    },
    clear(): void {
      for (const entry of [...entries.values()]) entry.release();
    },
  };
}

/** @internal */
export function renderValue(value: unknown): RenderCellValue {
  if (typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'bigint') return String(value);
  if (value == null) return null;
  try {
    return JSON.stringify(value) ?? null;
  } catch {
    return null;
  }
}

/** Writes the default grid cell as literal, direction-isolated text. */
export function renderGridCellText(element: HTMLElement, value: unknown): void {
  element.dir = 'auto';
  element.style.unicodeBidi = 'isolate';
  element.textContent = String(renderValue(value) ?? '');
}
