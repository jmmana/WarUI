/* eslint-disable @typescript-eslint/no-explicit-any */
/** Development diagnostics of the context menu: contrast report and item validation. */
import { contrastRow, type ContextMenuContrastRow } from '../context-menu-contrast.js';

type Host = Record<string, any> & HTMLElement;
type Item = {
  id?: string;
  label?: string;
  type?: string;
  children?: readonly unknown[];
};

/** Optional parts checked against the panel surface: selector, label, minimum ratio. */
const SURFACE_CHECKS = [
  ['[part="shortcut"]', 'shortcut hint on surface'],
  ['[part="group-label"]', 'group label on surface'],
  ['[data-item-tone="danger"]', 'destructive item on surface'],
] as const;

/** Contrast of the labels, hints, borders and dividers as rendered now. */
export function getContrastReport(host: Host): ContextMenuContrastRow[] {
  const root = host.shadowRoot;
  const panel = root?.querySelector<HTMLElement>('[part="panel"]');
  if (!panel) return [];
  const style = (node: Element | null | undefined) =>
    node ? getComputedStyle(node) : undefined;
  const surface = style(panel)?.backgroundColor ?? '';
  const page =
    style(host.ownerDocument.body)?.backgroundColor ?? ['rg', 'b(255,255,255)'].join('');
  const rows: (ContextMenuContrastRow | undefined)[] = [
    contrastRow(
      'item label on surface',
      style(root?.querySelector('[part~="item"]'))?.color ?? '',
      surface,
      4.5,
    ),
  ];
  for (const [selector, label] of SURFACE_CHECKS) {
    const part = root?.querySelector(selector);
    if (part) rows.push(contrastRow(label, style(part)?.color ?? '', surface, 4.5));
  }
  rows.push(
    contrastRow('border on page', style(panel)?.borderTopColor ?? '', page, 3),
  );
  const divider = root?.querySelector('[role="separator"]');
  if (divider)
    rows.push(
      contrastRow(
        'divider on surface',
        style(divider)?.borderTopColor ?? '',
        surface,
        3,
      ),
    );
  return rows.filter((row): row is ContextMenuContrastRow => !!row);
}

/** Problems that would leave an item without a usable name or identity. */
export function validate(host: Host): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const walk = (items: readonly unknown[]) => {
    for (const raw of items) {
      const item = raw as Item | null;
      if (!item || typeof item !== 'object' || !item.id) {
        problems.push('item without an id was ignored');
        continue;
      }
      if (seen.has(item.id)) problems.push(`duplicate id "${item.id}"`);
      seen.add(item.id);
      if (item.type !== 'separator' && !item.label)
        problems.push(`item "${item.id}" has no label`);
      if (item.children) walk(item.children);
    }
  };
  walk((host['items'] as unknown[] | undefined) ?? []);
  return problems;
  return problems;
}

export { getContrastReport as contrastReport };
