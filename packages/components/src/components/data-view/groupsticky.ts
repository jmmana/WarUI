import { registerDataViewFeatures } from './features.js';

export interface WarDataViewStickyGroupHeaders {
  /** Levels that pin; every level when omitted. */
  levels?: number[];
  /** Pixels kept free above the pinned headers. */
  offsetTop?: number;
}
export type WarDataViewStickyGroupHeadersOption =
  boolean | WarDataViewStickyGroupHeaders;

export interface WarDataViewStickyChange {
  keyPath: string[] | null;
  key: string | null;
}

interface StickyHost extends HTMLElement {
  stickyGroupHeaders: WarDataViewStickyGroupHeadersOption;
  emit(name: string, detail: unknown): void;
}

/** Whether a level pins, and the inset-block-start that stacks it below its parents. */
export function stickyFor(
  option: WarDataViewStickyGroupHeadersOption | undefined,
  level: number,
): { on: boolean; top: string } {
  if (!option) return { on: false, top: '0px' };
  const config = option === true ? {} : option;
  const levels = config.levels;
  const pinned = !levels || levels.includes(level);
  const above = levels ? levels.filter((l) => l < level).length : level;
  return {
    on: pinned,
    top: `calc(${config.offsetTop ?? 0}px + ${above} * var(--war-data-view-group-header-height, 2.5rem))`,
  };
}

const watching = new WeakMap<object, () => void>();
const last = new WeakMap<object, string | null>();

function pinned(host: StickyHost): string | null {
  const config =
    host.stickyGroupHeaders === true ? {} : host.stickyGroupHeaders || {};
  const line = host.getBoundingClientRect().top + (config.offsetTop ?? 0) + 1;
  let key: string | null = null;
  let best = -Infinity;
  for (const header of host.shadowRoot?.querySelectorAll<HTMLElement>(
    '[part="group-header"][data-sticky="true"]',
  ) ?? []) {
    const top = header.getBoundingClientRect().top;
    if (top <= line && top >= best) {
      best = top;
      key = header.dataset.key ?? null;
    }
  }
  return key;
}

/** Tracks the pinned group on scroll, throttled to animation frames. */
export function watchPinnedGroup(host: StickyHost): void {
  if (watching.has(host)) return;
  let frame = 0;
  const run = (): void => {
    frame = 0;
    if (!host.stickyGroupHeaders) return;
    const key = pinned(host);
    if (last.get(host) === key) return;
    last.set(host, key);
    host.emit('sticky-header-change', {
      key,
      keyPath: key === null ? null : keyPathOf(key),
    });
  };
  const onScroll = (): void => {
    if (!frame) frame = requestAnimationFrame(run);
  };
  host.addEventListener('scroll', onScroll, { passive: true });
  watching.set(host, onScroll);
}

function keyPathOf(key: string): string[] {
  if (key.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(key);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      /* plain key */
    }
  }
  return [key];
}

registerDataViewFeatures({ stickyFor, watchPinnedGroup });
