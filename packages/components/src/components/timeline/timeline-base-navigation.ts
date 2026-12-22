import { scroller, scrollToEvent, scrollToDate, goToToday, next, previous, zoomTo, fit, showDays, getViewState, setViewState, exportTokens } from './timeline-navigation.js';
import { getTimelineHost } from './timeline-host.js';
import { resolvedLocale, text, setMessages, tag, number, plural, formatDate, when, amount, iso } from './timeline-locale.js';
import { type WarTimelineMessages } from './timeline-messages.js';
import { loadMore } from './timeline-data.js';
import { type WarTimelineItem } from './timeline-core.js';
import { extent, pxPerDay, scaled, snapMs, handleKey, open, onScroll } from './timeline-interaction.js';
import type * as Dragging from './features/dragging.js';
import './timeline-render-layout.js';
import { TimelineEditingBase } from './timeline-base-editing.js';

/** Holds the navigation, locale, formatting and pointer handler members of the timeline. */
export class TimelineNavigationBase extends TimelineEditingBase {
  protected get scroller(): HTMLElement | null { return scroller(getTimelineHost(this)); }

  scrollToEvent(id: string): boolean { return scrollToEvent(getTimelineHost(this), id); }

  scrollToDate(date: string | number | Date): boolean { return scrollToDate(getTimelineHost(this), date); }

  goToToday(): boolean { return goToToday(getTimelineHost(this)); }

  /** Selects and reveals the following (or previous) event. */
  next(step = 1): void { next(getTimelineHost(this), step); }

  previous(): void { previous(getTimelineHost(this)); }

  zoomTo(zoom: number): void { zoomTo(getTimelineHost(this), zoom); }

  /** Zooms so that all events fit the width (or height). */
  fit(): void { fit(getTimelineHost(this)); }

  /** Shows `days` days. */
  showDays(days: number): void { showDays(getTimelineHost(this), days); }

  getViewState(): string { return getViewState(getTimelineHost(this)); }

  setViewState(state: string): boolean { return setViewState(getTimelineHost(this), state); }

  /** The current colour and spacing tokens. */
  exportTokens(): Record<string, string> { return exportTokens(getTimelineHost(this)); }

  protected get resolvedLocale(): string { return resolvedLocale(getTimelineHost(this)); }

  protected get text(): WarTimelineMessages { return text(getTimelineHost(this)); }

  setMessages(messages: Partial<WarTimelineMessages>): void { setMessages(getTimelineHost(this), messages); }

  protected get tag(): string { return tag(getTimelineHost(this)); }

  protected number(value: number, options?: Intl.NumberFormatOptions) { return number(getTimelineHost(this), value, options); }

  protected plural(count: number): string { return plural(getTimelineHost(this), count); }

  formatDate(time: number, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },): string { return formatDate(getTimelineHost(this), time, options); }

  protected when(item: WarTimelineItem): string { return when(getTimelineHost(this), item); }

  protected amount(value: number): string { return amount(getTimelineHost(this), value); }

  protected iso(value: string) { return iso(getTimelineHost(this), value); }

  protected extent(items: readonly WarTimelineItem[]): [number, number] { return extent(getTimelineHost(this), items); }

  protected get pxPerDay(): number { return pxPerDay(getTimelineHost(this)); }

  protected get scaled(): boolean { return scaled(getTimelineHost(this)); }

  protected snapMs(delta: number): number { return snapMs(getTimelineHost(this), delta); }

  protected readonly onKey = (event: KeyboardEvent) => handleKey(getTimelineHost(this), event);

  protected open(id: string): void { open(getTimelineHost(this), id); }

  protected readonly onPointerDown = (event: PointerEvent) => this.feature<typeof Dragging>('dragging')?.handlePointerDown(getTimelineHost(this), event);

  protected readonly onPointerMove = (event: PointerEvent) => this.feature<typeof Dragging>('dragging')?.handlePointerMove(getTimelineHost(this), event);

  protected readonly onPointerUp = () => this.feature<typeof Dragging>('dragging')?.handlePointerUp(getTimelineHost(this));

  protected readonly onScroll = () => onScroll(getTimelineHost(this));

  /** Asks `loadWindow` for the events after the last one; results are cached. */
  async loadMore(): Promise<number> { return loadMore(getTimelineHost(this)); }
}
