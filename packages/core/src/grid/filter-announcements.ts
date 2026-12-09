export interface FilterResultInput {
  readonly shown: number;
  readonly total: number;
  readonly activeFilters: number;
  readonly locale?: string;
}

/** Message read after a filter changes: how many rows match, or that none do. */
export function describeFilterResult(input: FilterResultInput): string {
  const nf = new Intl.NumberFormat(input.locale);
  const rule = new Intl.PluralRules(input.locale).select(input.shown);
  if (input.activeFilters === 0)
    return `Filters cleared. Showing all ${nf.format(input.total)} rows.`;
  if (input.shown === 0)
    return `No rows match ${input.activeFilters === 1 ? 'the filter' : `the ${String(input.activeFilters)} filters`}. ${nf.format(input.total)} rows are hidden.`;
  const noun = rule === 'one' ? 'row' : 'rows';
  return `${nf.format(input.shown)} ${noun} of ${nf.format(input.total)} match ${input.activeFilters === 1 ? '1 filter' : `${String(input.activeFilters)} filters`}.`;
}

/** Debounces announcements so typing in a filter box speaks only the final result. */
export function createFilterAnnouncer(
  announce: (message: string) => void,
  delay = 400,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    update(input: FilterResultInput): void {
      clearTimeout(timer);
      timer = setTimeout(() => announce(describeFilterResult(input)), delay);
    },
    cancel(): void {
      clearTimeout(timer);
    },
  };
}
