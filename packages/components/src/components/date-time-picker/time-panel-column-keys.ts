import { moveActive, edgeActive, typeaheadMatch } from './time-panel.js';
import { TimePanelState } from './time-panel-state.js';

/** The option of a column of words (AM and PM) a letter names; `a` and `p` are the first and second. */
function getLetterMatch(
  labels: readonly string[],
  key: string,
  enabled: readonly boolean[],
): number | undefined {
  if (labels.length !== 2 || labels.some((label) => /^\d/.test(label)))
    return undefined;
  const letter = key.toLowerCase();
  let index = labels.findIndex((label) =>
    label.toLowerCase().startsWith(letter),
  );
  if (index < 0) index = ['a', 'p'].indexOf(letter);
  return index >= 0 && enabled[index] ? index : undefined;
}

const MOVES = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];

/** Where an arrow, page, Home or End key goes in one column. */
function getMoveTarget(
  key: string,
  enabled: boolean[],
  from: number,
  o: { wrapNavigation: boolean; pageSize: number },
): number | undefined {
  if (key === 'Home' || key === 'End')
    return edgeActive(enabled, key === 'End');
  const paged = key.startsWith('Page');
  const step = paged ? o.pageSize : 1;
  const direction = key.endsWith('Down') ? 1 : -1;
  return moveActive(
    enabled,
    from,
    direction * step,
    !paged && o.wrapNavigation,
  );
}

/** Keyboard handling of the time panel columns. */
export class TimePanelColumnKeys extends TimePanelState {
  // ---- keyboard in the columns -------------------------------------------------

  readonly onColumnKey = (event: KeyboardEvent): void => {
    const target = event.composedPath()[0] as HTMLElement | undefined;
    const column = target?.closest<HTMLElement>('[role=listbox].column');
    if (!target || !column) return;
    const options = [
      ...column.querySelectorAll<HTMLButtonElement>('[role=option]'),
    ];
    const from = options.indexOf(target as HTMLButtonElement);
    if (from < 0) return;
    const enabled = options.map((o) => !o.disabled);
    const o = this.host.options();
    const key = this.host.getLatinText?.(event.key) ?? event.key;
    let to: number | undefined;
    const labels = options.map((b) => {
      const text = b.dataset['label'] ?? b.textContent.trim();
      return this.host.getLatinText?.(text) ?? text;
    });
    if (MOVES.includes(key)) to = getMoveTarget(key, enabled, from, o);
    else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      this.focusSiblingColumn(event, column, key);
      return;
    } else if (event.ctrlKey || event.metaKey) return;
    else if (/^\d$/.test(key)) to = this.getDigitTarget(event, labels, enabled);
    else if (/^\p{L}$/u.test(key)) to = getLetterMatch(labels, key, enabled);
    else return;
    event.preventDefault();
    if (to === undefined) return;
    const next = options[to];
    // Typed digits choose the value; the other keys only move.
    if (/^\d$/.test(key)) next?.click();
    if (to === from) return;
    options[from]!.tabIndex = -1;
    next!.tabIndex = 0;
    next?.focus();
    this.host.emit('active-change', {
      column: column.getAttribute('aria-label'),
      label: next?.textContent.trim(),
      index: to,
    });
  };

  /** The choice the digits typed so far name; says when that one is disabled. */
  private getDigitTarget(
    event: KeyboardEvent,
    labels: readonly string[],
    enabled: readonly boolean[],
  ): number | undefined {
    const key = this.host.getLatinText?.(event.key) ?? event.key;
    const text = this.typed.push(key, event.timeStamp || Date.now());
    const to = typeaheadMatch(text, labels, enabled);
    event.preventDefault();
    const all = labels.map(() => true);
    if (to === undefined && typeaheadMatch(text, labels, all) !== undefined)
      this.host.handleBlockedMatch?.();
    return to;
  }

  /** Moves focus to the selected option of the neighbouring column. */
  protected focusSiblingColumn(
    event: KeyboardEvent,
    column: HTMLElement,
    key: string,
  ): void {
    event.preventDefault();
    const host = this.host.hostElement;
    const rtl =
      (host as HTMLElement & { keyboardMode?: string }).keyboardMode !== 'logical' &&
      (host.closest('[dir]')?.getAttribute('dir') === 'rtl' || getComputedStyle(host).direction === 'rtl');
    const dir = (key === 'ArrowRight') !== rtl ? 1 : -1;
    const columns = [
      ...(column.parentElement?.querySelectorAll<HTMLElement>(
        '[role=listbox].column',
      ) ?? []),
    ];
    const next = columns[columns.indexOf(column) + dir];
    const pick =
      next?.querySelector<HTMLElement>('[aria-selected=true]') ??
      next?.querySelector<HTMLElement>('[role=option]:not([disabled])');
    pick?.focus();
  }
}
