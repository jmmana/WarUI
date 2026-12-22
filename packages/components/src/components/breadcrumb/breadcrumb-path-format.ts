import type { WarBreadcrumbItem } from './breadcrumb-types.js';

/** Text of a path in the chosen format. */
export function formatPath(
  items: readonly WarBreadcrumbItem[],
  format: 'text' | 'url' | 'markdown',
  separator: string,
): string {
  if (format === 'markdown')
    return items
      .map((item) => (item.href ? `[${item.label}](${item.href})` : item.label))
      .join(` ${separator} `);
  if (format === 'url')
    return (
      items
        .map((item) => item.href ?? '')
        .filter(Boolean)
        .at(-1) ?? ''
    );
  return items.map((item) => item.label).join(separator);
}
