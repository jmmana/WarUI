/** Types of the theming options (CALENDAR-A19). */
import type { EventApi } from '../events.js';

export type CalendarPartName =
  | 'root' | 'header' | 'toolbar' | 'body' | 'footer' | 'title' | 'button' | 'grid' | 'header-cell' | 'day-cell' | 'day-number'
  | 'week-number' | 'time-gutter' | 'slot' | 'all-day' | 'event' | 'event-title' | 'event-time' | 'more-link' | 'popover'
  | 'editor' | 'now-indicator' | 'empty-state' | 'resize-handle' | 'ghost' | 'agenda-row' | 'agenda-heading' | 'resource-label'
  | 'resource-lane' | 'mini-day' | 'notice';

export interface CalendarPartState {
  readonly part: CalendarPartName;
  readonly view: string;
  readonly date?: string;
  readonly event?: EventApi;
  /** `today`, `selected`, `weekend`, `outside-month`, `disabled`, `dragging`, `past`, `all-day`. */
  readonly states: readonly string[];
}

export interface CalendarSlotContext extends CalendarPartState {
  /** Resolved values of the colour and palette tokens. */
  readonly tokens: Readonly<Record<string, string>>;
}

export type CalendarSlotName = 'eventContent' | 'dayCellHeader' | 'toolbarStart' | 'toolbarEnd' | 'emptyState';

/** `classNames` option: extra classes per part. Keys are part names, camel case is accepted. */
export type CalendarClassNames = Readonly<Record<string, string | ((state: CalendarPartState) => string | null | undefined)>>;
export type CalendarSlots = Partial<Record<CalendarSlotName, (context: CalendarSlotContext) => Node | string | null | undefined>>;
export type CalendarSlotProps = Partial<Record<CalendarSlotName, { class?: string; style?: Record<string, string> }>>;
export type CalendarViewStyles = Readonly<Record<string, { tokens?: Record<string, string>; class?: string; style?: Record<string, string> }>>;

export interface CalendarAnimations {
  enabled?: boolean;
  /** Multiplies every duration; 0 makes changes instant. */
  scale?: number;
  style?: 'none' | 'fade' | 'slide';
  easing?: string;
}

export interface CalendarThemingOptions {
  /** `'layers'` moves the built-in looks into cascade layers, so any consumer rule wins. */
  styling: 'inline' | 'layers' | null;
  /** No visual CSS. `{ layout: false }` also drops the positioning. */
  unstyled: boolean | { layout: boolean } | null;
  classNames: CalendarClassNames | null;
  slots: CalendarSlots | null;
  slotProps: CalendarSlotProps | null;
  /** Precedence: library defaults, theme, density, view, event. Your own `--war-cal-*` beat theme and density. */
  viewStyles: CalendarViewStyles | null;
  /** `event.colorKey` to palette slot 1 to 10. */
  paletteMap: Readonly<Record<string, number>> | null;
  reducedMotion: 'system' | 'always' | 'never' | null;
  animations: CalendarAnimations | null;
  /** Where popovers are moved to; they keep the theme and density of their calendar. */
  portalContainer: HTMLElement | null;
}
