import { moveActive, edgeActive, typeaheadMatch } from './time-panel.js';
import { TimePanelState } from './time-panel-state.js';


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
    const key = event.key;
    let to: number | undefined;
    if (key === 'ArrowDown')
      to = moveActive(enabled, from, 1, o.wrapNavigation);
    else if (key === 'ArrowUp')
      to = moveActive(enabled, from, -1, o.wrapNavigation);
    else if (key === 'PageDown')
      to = moveActive(enabled, from, o.pageSize, false);
    else if (key === 'PageUp')
      to = moveActive(enabled, from, -o.pageSize, false);
    else if (key === 'Home') to = edgeActive(enabled, false);
    else if (key === 'End') to = edgeActive(enabled, true);
    else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      this.focusSiblingColumn(event, column, key);
      return;
    } else if (/^\d$/.test(key) && !event.ctrlKey && !event.metaKey) {
      const text = this.typed.push(key, event.timeStamp || Date.now());
      to = typeaheadMatch(
        text,
        options.map((b) => b.textContent.trim()),
        enabled,
      );
      event.preventDefault();
      if (to === undefined) return;
    } else return;
    event.preventDefault();
    if (to === undefined || to === from) return;
    const next = options[to];
    next?.focus();
    this.host.emit('active-change', {
      column: column.getAttribute('aria-label'),
      label: next?.textContent.trim(),
      index: to,
    });
  };


  /** Moves focus to the selected option of the neighbouring column. */
  protected focusSiblingColumn(
    event: KeyboardEvent,
    column: HTMLElement,
    key: string,
  ): void {
    event.preventDefault();
    const host = this.host.hostElement;
    const rtl =
      host.closest('[dir]')?.getAttribute('dir') === 'rtl' ||
      getComputedStyle(host).direction === 'rtl';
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
