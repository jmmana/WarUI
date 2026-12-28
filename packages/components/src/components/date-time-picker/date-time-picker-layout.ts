/** Which layout the date and time parts take, following `timePanelLayout` and the room there is. */
import type { ReactiveControllerHost } from 'lit';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** The pickers that already follow the size of the page. */
const watched = new WeakSet<DateTimePickerHost>();

/** The layout in use: `timePanelLayout` wins over `datetimeLayout`; `auto` follows the width. */
export function getDatetimeLayout(host: DateTimePickerHost): 'tabs' | 'side-by-side' | 'stacked' {
  const asked = host.timePanelLayout;
  if (asked === undefined) return host.datetimeLayout;
  if (asked === 'side') return 'side-by-side';
  if (asked !== 'auto') return asked;
  // A server has no window to measure.
  if (typeof window === 'undefined') return 'side-by-side';
  handleWatchWidth(host);
  const room = (host.display === 'inline' && host.parentElement?.clientWidth) || window.innerWidth;
  return room < (host.layoutBreakpoint ?? 600) ? 'tabs' : 'side-by-side';
}

/** Draws the picker again when the page or the box around it changes size, once per picker. */
function handleWatchWidth(host: DateTimePickerHost): void {
  if (watched.has(host)) return;
  watched.add(host);
  const redraw = (): void => host.requestUpdate();
  let observer: ResizeObserver | undefined;
  const controller = {
    hostConnected(): void {
      window.addEventListener('resize', redraw);
      if (typeof ResizeObserver === 'undefined' || !host.parentElement) return;
      observer = new ResizeObserver(redraw);
      observer.observe(host.parentElement);
    },
    hostDisconnected(): void {
      window.removeEventListener('resize', redraw);
      observer?.disconnect();
    },
  };
  (host as unknown as ReactiveControllerHost).addController(controller);
}
