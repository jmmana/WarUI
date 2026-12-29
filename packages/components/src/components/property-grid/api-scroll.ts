/** Where the rows are scrolled to, by property, and how to go there (F06, F16). */
import type { Core } from './api-core.js';
import type { WarPropertyApiState } from './api-types.js';

type Scroll = NonNullable<WarPropertyApiState['scroll']>;

export interface ScrollIntoViewOptions {
  readonly align?: 'start' | 'center' | 'end' | 'nearest';
  readonly behavior?: 'smooth' | 'instant';
  /** Opens what hides the row. */
  readonly expandAncestors?: boolean;
}

const getPathOf = (core: Core, row: HTMLElement): string => {
  const id = row.dataset.row!;
  return id.startsWith('category:')
    ? id
    : core.format(JSON.parse(id) as string[]);
};

/** The id of a row from its path; a heading is `category:Name`. */
export function getPathId(core: Core, path: string): string | undefined {
  if (path.startsWith('category:')) return path;
  const keys = core.getKeys(path);
  return keys && JSON.stringify(keys);
}

/** The offset, the first row in view and its neighbours. */
export function getScroll(core: Core): Scroll {
  const scroller = core.scroller();
  if (!scroller) return { top: 0 };
  const top = scroller.scrollTop;
  const edge = scroller.getBoundingClientRect().top;
  const all = [...scroller.querySelectorAll<HTMLElement>('[data-row]')];
  const at = all.findIndex((row) => row.getBoundingClientRect().bottom > edge);
  if (!top || at < 0) return { top };
  return {
    top,
    anchor: getPathOf(core, all[at]!),
    offset: Math.round(edge - all[at]!.getBoundingClientRect().top),
    near: [
      ...all.slice(at + 1, at + 4),
      ...all.slice(Math.max(0, at - 1), at),
    ].map((row) => getPathOf(core, row)),
  };
}

function setTop(
  scroller: HTMLElement,
  top: number,
  behavior: ScrollBehavior,
): Promise<void> {
  const target = Math.max(0, top);
  const moves = Math.abs(scroller.scrollTop - target) >= 1;
  if (!scroller.scrollTo) scroller.scrollTop = target;
  else scroller.scrollTo({ top: target, behavior });
  if (!moves || behavior !== 'smooth') return Promise.resolve();
  return new Promise((done) => {
    const end = () => {
      clearTimeout(timer);
      scroller.removeEventListener('scrollend', end);
      done();
    };
    const timer = setTimeout(end, 1000);
    scroller.addEventListener('scrollend', end);
  });
}

/** The row, drawn first when virtualization left it out. */
async function loadRow(
  core: Core,
  id: string,
): Promise<HTMLElement | undefined> {
  const found = core.element(id);
  const scroller = core.scroller();
  if (found || !core.grid.virtualization || !scroller) return found;
  const rows = core.rows(false);
  const at = rows.findIndex((row) => row.id === id);
  if (at < 0) return undefined;
  const sample = scroller.querySelector<HTMLElement>('[data-row]');
  scroller.scrollTop = at * (sample?.offsetHeight || 36);
  scroller.dispatchEvent(new Event('scroll'));
  await core.draw();
  return core.element(id);
}

function getTarget(
  scroller: HTMLElement,
  row: HTMLElement,
  align: ScrollIntoViewOptions['align'],
): number {
  const box = scroller.getBoundingClientRect();
  const at = row.getBoundingClientRect();
  const start = scroller.scrollTop + at.top - box.top;
  const end = start + at.height - scroller.clientHeight;
  if (align === 'start') return start;
  if (align === 'end') return end;
  if (align === 'center') return (start + end) / 2;
  if (at.top < box.top) return start;
  return at.bottom > box.bottom ? end : scroller.scrollTop;
}

const prefersStill = (): boolean =>
  Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** Never moves the focus. False when the row cannot be shown. */
export async function scrollToPath(
  core: Core,
  path: string,
  { align = 'start', behavior = 'instant' }: ScrollIntoViewOptions = {},
  offset = 0,
): Promise<boolean> {
  const id = getPathId(core, path);
  const row = id ? await loadRow(core, id) : undefined;
  const scroller = core.scroller();
  if (!row || !scroller) return false;
  const motion = prefersStill() ? 'instant' : behavior;
  await setTop(scroller, getTarget(scroller, row, align) + offset, motion);
  return true;
}

/** The anchor, else a neighbour, else what holds it; pixels as a last resort. */
export async function applyScroll(core: Core, saved: Scroll): Promise<void> {
  const scroller = core.scroller();
  if (!scroller) return;
  const { anchor, near = [], offset = 0 } = saved;
  if (core.options.scrollMode !== 'pixel' && anchor) {
    const shown = new Set(core.rows(false).map((row) => row.id));
    const keys = core.getKeys(anchor) ?? [];
    const parents = keys.map((_, i) => core.format(keys.slice(0, -i - 1)));
    for (const path of [anchor, ...near, ...parents.filter(Boolean)]) {
      const id = getPathId(core, path);
      if (!id || !shown.has(id)) continue;
      const moved = await scrollToPath(
        core,
        path,
        {},
        path === anchor ? offset : 0,
      );
      if (moved) return;
    }
  }
  scroller.scrollTop = saved.top;
}
