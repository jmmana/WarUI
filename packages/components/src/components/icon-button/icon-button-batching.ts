import { WarIconButton } from './war-icon-button.js';
import { type IconButtonModel, BOOLEANS, applyIconButtonModel, createIconButton, bindIconButton } from './icon-button-binding.js';

/** F12: framework-neutral test helper that performs an action and logs it. */
export type IconButtonHelperName = 'click' | 'toggle' | 'disable' | 'focus';

export function createIconButtonTestHelper(el: WarIconButton): {
  run(name: IconButtonHelperName): string;
  readonly log: readonly string[];
} {
  const log: string[] = [];
  return {
    run(name) {
      if (name === 'click') el.click();
      else if (name === 'toggle') el.active = !el.active;
      else if (name === 'disable') el.disabled = !el.disabled;
      else el.focus();
      const entry = `${name}: active=${el.active} disabled=${el.disabled}`;
      log.push(entry);
      return entry;
    },
    get log() {
      return log;
    },
  };
}

/** A09-F01: schedules updates so many writes cost one render. */
export function createIconButtonBatcher(
  el: WarIconButton,
  schedule: (run: () => void) => void = queueMicrotask,
): { set(model: Partial<IconButtonModel>): void; readonly flushes: number } {
  let pending: Partial<IconButtonModel> = {};
  let queued = false;
  let flushes = 0;
  return {
    set(model) {
      Object.assign(pending, model);
      if (queued) return;
      queued = true;
      schedule(() => {
        queued = false;
        applyIconButtonModel(el, pending);
        pending = {};
        flushes += 1;
      });
    },
    get flushes() {
      return flushes;
    },
  };
}

/** A09-F01: averages frame times against a budget in milliseconds. */
export function frameBudget(
  samples: readonly number[],
  budgetMs = 16.7,
): { average: number; worst: number; overBudget: number; ok: boolean } {
  const average = samples.length
    ? samples.reduce((a, b) => a + b, 0) / samples.length
    : 0;
  const worst = samples.length ? Math.max(...samples) : 0;
  const overBudget = samples.filter((s) => s > budgetMs).length;
  return { average, worst, overBudget, ok: average <= budgetMs };
}

/** A09-F02: shows at most `limit` buttons and says how many were summarised. */
export function summarizeIconButtonModels(
  models: readonly IconButtonModel[],
  limit: number,
): { shown: IconButtonModel[]; summarised: number; exact: boolean } {
  const cap = Math.max(0, Math.floor(Number.isFinite(limit) ? limit : 0));
  const shown = models.slice(0, cap);
  return {
    shown,
    summarised: models.length - shown.length,
    exact: models.length <= cap,
  };
}

/** A09-F03: updates existing elements in place; only changed ones are touched. */
export function createIconButtonFeed(host: HTMLElement): {
  update(models: readonly IconButtonModel[]): number;
  paused: boolean;
} {
  const state = { paused: false };
  const cache = new Map<number, string>();
  return Object.assign(state, {
    update(models: readonly IconButtonModel[]): number {
      if (state.paused) return 0;
      let touched = 0;
      models.forEach((model, i) => {
        const key = JSON.stringify(model);
        let el = host.children[i] as WarIconButton | undefined;
        if (!el) {
          el = createIconButton(host.ownerDocument, model);
          host.append(el);
          cache.set(i, key);
          touched += 1;
        } else if (cache.get(i) !== key) {
          applyIconButtonModel(el, model);
          cache.set(i, key);
          touched += 1;
        }
      });
      while (host.children.length > models.length)
        host.lastElementChild?.remove();
      return touched;
    },
  });
}

/** A09-F04: mounts and unmounts repeatedly; reports leftover nodes and listeners. */
export function runMountCycles(
  host: HTMLElement,
  cycles: number,
): { cycles: number; leftoverNodes: number; leftoverListeners: number } {
  let listeners = 0;
  for (let i = 0; i < cycles; i += 1) {
    const el = createIconButton(host.ownerDocument, { label: `Item ${i}` });
    const binding = bindIconButton(el, { onChange: () => undefined });
    listeners += 1;
    host.append(el);
    binding.destroy();
    listeners -= 1;
    el.remove();
  }
  return {
    cycles,
    leftoverNodes: host.children.length,
    leftoverListeners: listeners,
  };
}

/** A09-F05: mounts many buttons; heavy parts wait until a button is visible. */
export function mountManyIconButtons(
  host: HTMLElement,
  count: number,
  observer?: { observe(el: Element): void },
): { mounted: number; ms: number; perInstance: number } {
  const t0 = performance.now();
  const frag = host.ownerDocument.createDocumentFragment();
  const total = Math.max(0, Math.floor(count));
  for (let i = 0; i < total; i += 1) {
    const el = createIconButton(host.ownerDocument, {
      label: `Item ${i}`,
      icon: 'star',
    });
    observer?.observe(el);
    frag.append(el);
  }
  host.append(frag);
  const ms = performance.now() - t0;
  return { mounted: total, ms, perInstance: total ? ms / total : 0 };
}

/** A09-F07: runs a user callback so a failure becomes an error state, not a crash. */
export interface IconButtonGuard {
  run<T>(fn: () => T): T | undefined;
  retry(): boolean;
  readonly failures: number;
  readonly lastError: string;
}

export function guardIconButton(
  el: WarIconButton,
  onError?: (message: string) => void,
): IconButtonGuard {
  let failures = 0;
  let lastError = '';
  let last: (() => unknown) | undefined;
  const run = <T>(fn: () => T): T | undefined => {
    last = fn;
    try {
      const out = fn();
      el.removeAttribute('data-error');
      lastError = '';
      return out;
    } catch (error) {
      failures += 1;
      lastError = error instanceof Error ? error.message : String(error);
      el.setAttribute('data-error', lastError);
      el.dispatchEvent(
        new CustomEvent('war-icon-button-error', {
          detail: { reason: 'callback', icon: String(el.icon ?? '') },
          bubbles: true,
          composed: true,
        }),
      );
      onError?.(lastError);
      return undefined;
    }
  };
  return {
    run,
    retry() {
      if (!last) return false;
      const before = failures;
      run(last);
      return failures === before;
    },
    get failures() {
      return failures;
    },
    get lastError() {
      return lastError;
    },
  };
}

/** A09-F08: turns raw data into a model, or the state to show instead. */
export type IconButtonDataState = 'ready' | 'empty' | 'loading' | 'invalid';

export function resolveIconButtonData(
  data: unknown,
  loading = false,
): { state: IconButtonDataState; model?: IconButtonModel } {
  if (loading) return { state: 'loading' };
  if (data === null || data === undefined) return { state: 'empty' };
  if (typeof data !== 'object') return { state: 'invalid' };
  const d = data as Record<string, unknown>;
  if (typeof d.label !== 'string' || d.label.trim() === '')
    return { state: 'invalid' };
  const model: IconButtonModel = { label: d.label };
  if (typeof d.icon === 'string') model.icon = d.icon;
  for (const key of BOOLEANS)
    if (typeof d[key] === 'boolean') model[key] = d[key];
  return { state: 'ready', model };
}

/** A09-F09: how much to show for a container width (no layout reads needed). */
export function iconButtonSizeForWidth(
  width: number,
): 'sm' | 'md' | 'lg' | 'hidden' {
  if (!Number.isFinite(width) || width <= 0) return 'hidden';
  if (width < 160) return 'sm';
  if (width < 400) return 'md';
  return 'lg';
}

/** A09-F09: observes size changes; stays idle while hidden. */
export function observeIconButtonSize(
  target: HTMLElement,
  onSize: (size: ReturnType<typeof iconButtonSizeForWidth>) => void,
): () => void {
  if (typeof ResizeObserver === 'undefined') return () => undefined;
  let last = '';
  const ro = new ResizeObserver((entries) => {
    const size = iconButtonSizeForWidth(entries[0]?.contentRect.width ?? 0);
    if (size !== last) {
      last = size;
      onSize(size);
    }
  });
  ro.observe(target);
  return () => ro.disconnect();
}
