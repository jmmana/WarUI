import type { WarAutocomplete } from '@warlockcode/warui';
import { defineListboxExample } from './listbox-example.js';

export { countries } from './listbox-example.js';

/** Live example of one WarAutocomplete feature, with an event log and a theme switch. */
export const warAutocompleteExample = defineListboxExample<WarAutocomplete>({
  tag: 'war-autocomplete',
  react: 'WarAutocomplete',
});

/** A paged data source: `total` generated items, `delay` ms per page, optional failure of page 2. */
export function pagedItems(
  total: number,
  delay = 300,
  options: { failSecondOnce?: boolean } = {},
) {
  let failed = false;
  return ({
    offset,
    pageSize = 10,
    query,
  }: {
    offset: number;
    pageSize?: number;
    query: string;
  }) =>
    new Promise<{ items: string[]; total: number; nextCursor: number | null }>(
      (resolve, reject) =>
        setTimeout(() => {
          if (options.failSecondOnce && offset > 0 && !failed) {
            failed = true;
            reject(new Error('page failed'));
            return;
          }
          const items = Array.from(
            { length: Math.max(0, Math.min(pageSize, total - offset)) },
            (_, i) => `${query || 'Item'} ${offset + i + 1}`,
          );
          resolve({
            items,
            total,
            nextCursor: offset + pageSize >= total ? null : offset + pageSize,
          });
        }, delay),
    );
}
