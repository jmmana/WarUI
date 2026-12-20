import type { WarButtonGroupToolbarState, WarButtonGroupInteractionKind, WarButtonGroupOption } from './button-group-toolbar-persistence.js';

export interface WarButtonGroupToolbarCollapse {
  state: WarButtonGroupToolbarState;
  collapsedGroups: string[];
  availableWidth: number;
}



export interface WarButtonGroupInteraction {
  kind: WarButtonGroupInteractionKind;
  value: string | number | boolean | null;
  values: (string | number | boolean)[];
  index: number;
  pattern: string;
  mode: string;
  source: 'pointer' | 'keyboard' | 'api';
  timestamp: number;
}



export interface ToolbarMessages {
  bold: string;
  italic: string;
  underline: string;
  list: string;
  grid: string;
  pagerPrevious: string;
  pagerNext: string;
  pagerPage: (page: number, count: number) => string;
  rangeDay: string;
  rangeWeek: string;
  rangeMonth: string;
  rangeCustom: string;
}



// ---- Pattern option builders (F01 - F04) ----

/** Default formatting toolbar options (Bold, Italic, Underline) with shortcuts. */
export function defaultFormatOptions(
  messages: Pick<ToolbarMessages, 'bold' | 'italic' | 'underline'>,
): WarButtonGroupOption[] {
  return [
    { value: 'bold', label: messages.bold, shortcut: 'Mod+B' },
    { value: 'italic', label: messages.italic, shortcut: 'Mod+I' },
    { value: 'underline', label: messages.underline, shortcut: 'Mod+U' },
  ];
}



/** Default segmented view switcher options. */
export function defaultSegmentedOptions(
  messages: Pick<ToolbarMessages, 'list' | 'grid'>,
): WarButtonGroupOption[] {
  return [
    { value: 'list', label: messages.list },
    { value: 'grid', label: messages.grid },
  ];
}



export interface PagerItem {
  kind: 'prev' | 'page' | 'ellipsis' | 'next';
  page?: number;
  label: string;
  ariaLabel: string;
  disabled: boolean;
  current: boolean;
}



/** Clamps a numeric value safely into an integer range. */
export function clampPage(page: number, totalPages: number): number {
  const total =
    Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0;
  if (total === 0) return 1;
  const parsed = Number.isFinite(page) ? Math.floor(page) : 1;
  return Math.min(total, Math.max(1, parsed));
}



/**
 * Builds compact pagination items (Previous, numbered pages with ellipsis for
 * large page counts, and Next) while disabling ends safely.
 */
export function buildPagerItems(
  page: number,
  totalPages: number,
  siblingCount: number,
  messages: Pick<ToolbarMessages, 'pagerPrevious' | 'pagerNext' | 'pagerPage'>,
): PagerItem[] {
  const total =
    Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0;
  const current = clampPage(page, total);
  const siblings = Number.isFinite(siblingCount)
    ? Math.max(0, Math.min(5, Math.floor(siblingCount)))
    : 1;

  const items: PagerItem[] = [
    {
      kind: 'prev',
      page: Math.max(1, current - 1),
      label: '‹',
      ariaLabel: messages.pagerPrevious,
      disabled: total === 0 || current <= 1,
      current: false,
    },
  ];

  handleTotal(total, current, siblings, items, messages);

  items.push({
    kind: 'next',
    page: total === 0 ? 1 : Math.min(total, current + 1),
    label: '›',
    ariaLabel: messages.pagerNext,
    disabled: total === 0 || current >= total,
    current: false,
  });

  return items;
}

/** Handles total for buildPagerItems. */
function handleTotal(total: number, current: number, siblings: number, items: PagerItem[], messages: Pick<ToolbarMessages, "pagerPrevious" | "pagerNext" | "pagerPage">) {
  if (total > 0) {
    const pages = new Set<number>([1, total]);
    for (let i = Math.max(1, current - siblings); i <= Math.min(total, current + siblings); i++) {
      pages.add(i);
    }
    const sorted = [...pages].sort((a, b) => a - b);
    let previous = 0;
    for (const num of sorted) {
      if (num - previous === 2) {
        items.push({
          kind: 'page',
          page: previous + 1,
          label: String(previous + 1),
          ariaLabel: messages.pagerPage(previous + 1, total),
          disabled: false,
          current: previous + 1 === current,
        });
      } else if (num - previous > 2) {
        items.push({
          kind: 'ellipsis',
          label: '…',
          ariaLabel: '…',
          disabled: true,
          current: false,
        });
      }
      items.push({
        kind: 'page',
        page: num,
        label: String(num),
        ariaLabel: messages.pagerPage(num, total),
        disabled: false,
        current: num === current,
      });
      previous = num;
    }
  }
}
