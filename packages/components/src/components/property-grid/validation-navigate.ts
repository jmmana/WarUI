/** Moves the focus from one error to the next (F17). */
import { getRegion } from './binding.js';
import type { createNavigation } from './api-navigate.js';
import { getBlocking, getVisible, type Engine } from './validation-engine.js';
import { getRows } from './validation-answers.js';
import { getRowPath } from './validation-triggers.js';
import { getWords } from './validation-text.js';

export interface Navigator {
  readonly engine: Engine;
  readonly focusProperty: ReturnType<typeof createNavigation>['focusProperty'];
  /** Path the last navigation went to. */
  current: string | undefined;
}

/** The paths with blocking errors, in grid order; `''` is the banner. */
export const getErrorPaths = (engine: Engine): string[] => [
  ...new Set(
    getVisible(engine)
      .filter((item) => getBlocking(engine).includes(item.severity))
      .map((item) => item.path),
  ),
];

/** Goes to a field: opens what holds it, clears the filter and focuses it. */
export async function focusError(
  nav: Navigator,
  path: string,
): Promise<boolean> {
  const { engine } = nav;
  const root = engine.core.grid.shadowRoot!;
  nav.current = path;
  if (path === '') {
    const banner =
      root.querySelector<HTMLElement>('[data-validation="banner"]') ??
      root.querySelector<HTMLElement>('[data-validation="summary"]');
    banner?.focus();
    return Boolean(banner);
  }
  const row = getRows(engine.core).find(
    (one) => engine.core.format(one.path) === path,
  );
  const edit =
    engine.options.summary?.openEditorOnNavigate !== false && !row?.readOnly;
  if (
    !(await nav.focusProperty(path, {
      edit,
      clearFilter: engine.options.summary?.clearFilterOnNavigate !== false,
    }))
  ) {
    const label = row?.label ?? path;
    getRegion(engine.core.grid).announce(
      getWords(engine.run.source, 'Hidden', { label }),
    );
    return false;
  }
  if (row?.readOnly) {
    const cell = engine.core
      .element(row.id)
      ?.querySelector<HTMLElement>('[part="value"]');
    if (cell) cell.tabIndex = -1;
    cell?.focus();
  }
  return true;
}

/** The next or previous error, wrapping around, with its position said. */
export async function focusStep(
  nav: Navigator,
  step: 1 | -1,
): Promise<boolean> {
  const { engine } = nav;
  const paths = getErrorPaths(engine);
  if (!paths.length) return false;
  const root = engine.core.grid.shadowRoot!;
  const here = getRowPath(engine, root.activeElement) ?? nav.current;
  const at = paths.indexOf(here ?? '');
  const index =
    at < 0
      ? step > 0
        ? 0
        : paths.length - 1
      : (at + step + paths.length) % paths.length;
  const isDone = await focusError(nav, paths[index]!);
  getRegion(engine.core.grid).announce(
    getWords(engine.run.source, 'Position', {
      index: index + 1,
      count: paths.length,
    }),
  );
  return isDone;
}

/** True when a key press is the shortcut, such as `Alt+Shift+N`. */
export function isShortcut(event: KeyboardEvent, shortcut: string): boolean {
  if (!shortcut) return false;
  const parts = shortcut.toLowerCase().split('+');
  const key = parts.pop()!;
  const held = (name: string) => parts.includes(name);
  // With Alt, some layouts type another letter: the key code is read.
  const isKey =
    event.code.toLowerCase() === `key${key}` || event.key.toLowerCase() === key;
  return (
    isKey &&
    event.altKey === held('alt') &&
    event.shiftKey === held('shift') &&
    event.ctrlKey === held('ctrl') &&
    event.metaKey === held('meta')
  );
}

/** Listens to the next and previous error keys. */
export function createShortcuts(nav: Navigator): () => void {
  const { grid } = nav.engine.core;
  const handle = (event: Event): void => {
    const key = event as KeyboardEvent;
    const {
      nextErrorShortcut = 'Alt+Shift+N',
      previousErrorShortcut = 'Alt+Shift+P',
    } = nav.engine.options;
    const step = isShortcut(key, nextErrorShortcut)
      ? 1
      : isShortcut(key, previousErrorShortcut)
        ? -1
        : 0;
    // Screen readers keep their keys: nothing is taken but the shortcut.
    if (!step) return;
    key.preventDefault();
    void focusStep(nav, step);
  };
  grid.addEventListener('keydown', handle);
  return () => grid.removeEventListener('keydown', handle);
}
