/**
 * WarCalendar print layout shell (CALE-A01-F26, issue #241).
 *
 * Print transformations (applied inline, fully reversible):
 *  - the host and the calendar root get `overflow: visible` and automatic
 *    heights (including max-height: none);
 *  - every descendant whose computed overflow is auto, scroll or overlay gets
 *    the same treatment, so nothing inside the calendar can scroll;
 *  - table rows and role="row" elements get `break-inside: avoid`;
 *  - optionally the toolbar is hidden (`display: none`);
 *  - the root gets a `data-print-layout` attribute.
 *
 * Restore contract: before entering, the `style` attribute and the scroll
 * offsets of the host, the root and every descendant are recorded. Exiting
 * writes the original `style` attribute back (or removes it), removes
 * `data-print-layout` and then restores all scroll offsets.
 *
 * `beforeprint` / `afterprint` are dispatched as non-bubbling CustomEvents on
 * the host when the layout is entered / exited. In `printMode: 'auto'` the
 * layout follows the window `beforeprint` / `afterprint` events. Heading
 * structure is never altered. Sticky headers repeat on printed pages where the
 * browser supports it (thead stays a table-header-group).
 */
import type { CalendarLike } from './war-calendar-instances.js';

export type PrintMode = 'auto' | 'manual';

export interface PrintLayoutOptions {
  /** Default: 'manual'. */
  printMode?: PrintMode;
  /** Hide the toolbar while the print layout is active. Default: true. */
  hideToolbar?: boolean;
}

export interface PrintLayoutController {
  readonly active: boolean;
  enterPrintLayout(): boolean;
  exitPrintLayout(): boolean;
  setHideToolbar(hide: boolean): void;
  dispose(): void;
}

interface Snapshot {
  readonly el: HTMLElement;
  readonly style: string | null;
  readonly top: number;
  readonly left: number;
}

const SCROLLABLE = /auto|scroll|overlay/;

export function createPrintLayout(
  calendar: CalendarLike,
  options: PrintLayoutOptions = {},
): PrintLayoutController {
  const printMode: PrintMode = options.printMode ?? 'manual';
  let hideToolbar = options.hideToolbar ?? true;
  let snapshots: Snapshot[] | null = null;
  let printRoot: HTMLElement | null = null;
  let enteredByPrint = false;

  const view = (): Window =>
    calendar.el.ownerDocument.defaultView ?? (globalThis as unknown as Window);

  const expand = (el: HTMLElement): void => {
    el.style.setProperty('overflow', 'visible');
    el.style.setProperty('overflow-x', 'visible');
    el.style.setProperty('overflow-y', 'visible');
    el.style.setProperty('height', 'auto');
    el.style.setProperty('max-height', 'none');
    el.style.setProperty('block-size', 'auto');
    el.style.setProperty('max-block-size', 'none');
  };

  const apply = (root: HTMLElement): void => {
    const nodes = [calendar.el, root, ...root.querySelectorAll<HTMLElement>('*')];
    snapshots = nodes.map((el) => ({
      el,
      style: el.getAttribute('style'),
      top: el.scrollTop,
      left: el.scrollLeft,
    }));
    printRoot = root;
    for (const { el } of snapshots) {
      const computed = view().getComputedStyle(el);
      const scrollable = [
        computed.overflow,
        computed.overflowX,
        computed.overflowY,
      ].some((value) => SCROLLABLE.test(value));
      if (el === calendar.el || el === root || scrollable) expand(el);
      if (el.matches('tr,[role="row"]')) {
        el.style.setProperty('break-inside', 'avoid');
      }
    }
    if (hideToolbar) {
      calendar.getRegionElement('toolbar')?.style.setProperty('display', 'none');
    }
    root.setAttribute('data-print-layout', '');
  };

  const restore = (): boolean => {
    const taken = snapshots;
    if (!taken) return false;
    snapshots = null;
    for (const { el, style } of taken) {
      if (style === null) el.removeAttribute('style');
      else el.setAttribute('style', style);
    }
    printRoot?.removeAttribute('data-print-layout');
    printRoot = null;
    for (const { el, top, left } of taken) {
      el.scrollTop = top;
      el.scrollLeft = left;
    }
    return true;
  };

  const enter = (): boolean => {
    if (snapshots || !calendar.mounted) return false;
    const root = calendar.getRegionElement('body')?.parentElement;
    if (!root) return false;
    calendar.el.dispatchEvent(new CustomEvent('beforeprint'));
    apply(root);
    return true;
  };

  const exit = (): boolean => {
    enteredByPrint = false;
    if (!restore()) return false;
    calendar.el.dispatchEvent(new CustomEvent('afterprint'));
    return true;
  };

  const onBeforePrint = (): void => {
    if (enter()) enteredByPrint = true;
  };
  const onAfterPrint = (): void => {
    if (enteredByPrint) exit();
  };
  if (printMode === 'auto') {
    view().addEventListener('beforeprint', onBeforePrint);
    view().addEventListener('afterprint', onAfterPrint);
  }

  return {
    get active() {
      return snapshots !== null;
    },
    enterPrintLayout: enter,
    exitPrintLayout: exit,
    setHideToolbar(hide) {
      hideToolbar = Boolean(hide);
      const root = printRoot;
      if (snapshots && root) {
        restore();
        apply(root);
      }
    },
    dispose() {
      view().removeEventListener('beforeprint', onBeforePrint);
      view().removeEventListener('afterprint', onAfterPrint);
      exit();
    },
  };
}