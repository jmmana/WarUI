import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

/** State of a cell, given to `renderDayCell`, `renderMonthCell`, `cellClass` and `getCellDescription`. */
export interface WarDateTimePickerCellContext {
  date: Date;
  iso: string;
  label: string;
  isToday: boolean;
  isSelected: boolean;
  isDisabled: boolean;
  isAdjacent: boolean;
  /** The view of the cell; set for `renderMonthCell` and `cellClass`. */
  view?: 'day' | 'month' | 'quarter' | 'year' | 'decade';
  /** The cell holds today. */
  isCurrent?: boolean;
  /** The cell is the one the keyboard is on. */
  isFocused?: boolean;
}

export interface WarDateTimePickerBadge {
  /** `yyyy-MM-dd`. */
  date: string;
  value: number | string;
  variant?: 'neutral' | 'info' | 'warning' | 'danger';
}

export interface WarDateTimePickerIndicator {
  /** `yyyy-MM-dd`. */
  date: string;
  color?: string;
  label?: string;
  category?: string;
}

export interface WarDateTimePickerIndicatorCategory {
  id: string;
  label: string;
  color?: string;
}

export interface CellMarks {
  badges?: readonly WarDateTimePickerBadge[] | undefined;
  badgeMax?: number | undefined;
  hideZeroBadges?: boolean | undefined;
  indicators?: readonly WarDateTimePickerIndicator[] | undefined;
  categories?: readonly WarDateTimePickerIndicatorCategory[] | undefined;
  maxIndicators?: number | undefined;
  position?: 'bottom' | 'top' | 'corner' | undefined;
}

/** Renders the numeric badge of a day. */
function renderBadge(badge: WarDateTimePickerBadge | undefined, max: number) {
  return badge
    ? html`<span
        part="badge"
        class="badge"
        data-variant=${badge.variant ?? 'neutral'}
        aria-hidden="true"
        >${typeof badge.value === 'number' && badge.value > max ? `${max}+` : badge.value}</span
      >`
    : nothing;
}

/** Renders the indicator dots of a day, with the overflow count. */
function renderDots(found: readonly WarDateTimePickerIndicator[], shown: readonly WarDateTimePickerIndicator[], marks: CellMarks) {
  const categories = marks.categories;
  return found.length
      ? html`<span
          part="indicators"
          class="dots"
          data-position=${marks.position ?? 'bottom'}
          aria-hidden="true"
          >${shown.map((i) => {
            const color =
              i.color ?? categories?.find((c) => c.id === i.category)?.color;
            return html`<span
              part="indicator"
              class="dot"
              style=${styleMap(color ? { background: color } : {})}
            ></span>`;
          })}${
            found.length > shown.length
              ? html`<span class="more">+${found.length - shown.length}</span>`
              : nothing
          }</span
        >`
      : nothing;
}

/** Badge and dots of one day, plus the words a screen reader needs for them. */
export function getCellMarks(iso: string, marks: CellMarks) {
  const badge = marks.badges?.find(
    (b) => b.date === iso && !(marks.hideZeroBadges && b.value === 0),
  );
  const max = marks.badgeMax ?? 99;
  const categories = marks.categories;
  const order = (category: string | undefined) =>
    categories?.findIndex((c) => c.id === category) ?? 0;
  const found = (marks.indicators ?? [])
    .filter((i) => i.date === iso && (!categories || order(i.category) >= 0))
    .sort((a, b) => order(a.category) - order(b.category));
  const shown = found.slice(0, Math.max(marks.maxIndicators ?? 3, 0));
  const words = [
    badge ? String(badge.value) : '',
    ...found.map(
      (i) =>
        i.label ?? categories?.find((c) => c.id === i.category)?.label ?? '',
    ),
  ].filter(Boolean);
  const content = html`${renderBadge(badge, max)}${renderDots(found, shown, marks)}`;
  return { content, words };
}

export const cellContentStyles = css`
  .cell {
    position: relative;
  }
  /* Default look of days out of range and of the header buttons. */
  .cell:disabled,
  .cell[aria-disabled='true'] {
    opacity: 0.45;
    text-decoration: line-through;
    cursor: not-allowed;
  }
  .header button {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--war-radius-sm);
    min-inline-size: var(--war-control-block-size, 2.25rem);
    min-block-size: var(--war-control-block-size, 2.25rem);
    cursor: pointer;
  }
  .header button:hover:not(:disabled) {
    border-color: var(--war-color-border-subtle);
  }
  .header button:disabled:not(.title) {
    opacity: 0.45;
    cursor: default;
  }
  .header button:focus-visible {
    outline: var(--war-focus-width, 2px) solid var(--war-color-focus-ring);
  }
  /* Room above every number, so a badge never covers one. */
  .cell[data-badged] {
    padding-block-start: 0.8em;
  }
  .badge {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    min-inline-size: 1em;
    padding: 0 0.2em;
    border-radius: 1em;
    border: 1px solid var(--war-color-border);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font-size: 0.6em;
    line-height: 1.3;
  }
  .badge[data-variant='info'] {
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
  }
  .badge[data-variant='warning'] {
    border: 2px dashed var(--war-color-danger);
  }
  .badge[data-variant='danger'] {
    border: 2px solid var(--war-color-danger);
  }
  .dots {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 1px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 2px;
    font-size: 0.55em;
    line-height: 1;
  }
  .dots[data-position='top'] {
    inset-block: 1px auto;
  }
  .dots[data-position='corner'] {
    inset-inline-end: auto;
    inset-inline-start: 2px;
  }
  .dot {
    inline-size: 5px;
    block-size: 5px;
    border-radius: 50%;
    background: var(--war-color-primary);
  }
`;
export { getCellMarks as cellMarks };
