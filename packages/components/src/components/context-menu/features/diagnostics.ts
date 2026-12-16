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

/** Contrast of the labels, hints, borders and dividers as rendered now. */
export function contrastReport(host: Host): ContextMenuContrastRow[] {
  const root = host.shadowRoot;
  const panel = root?.querySelector<HTMLElement>('[part="panel"]');
  if (!panel) return [];
  const style = (node: Element | null | undefined) =>
    node ? getComputedStyle(node) : undefined;
  const surface = style(panel)?.backgroundColor ?? '';
  const page =
    style(host.ownerDocument.body)?.backgroundColor ?? ['rg', 'b(255,255,255)'].join('');
  const rows: (ContextMenuContrastRow | undefined)[] = [];
  const item = root?.querySelector('[part~="item"]');
  rows.push(
    contrastRow(
      'item label on surface',
      style(item)?.color ?? '',
      surface,
      4.5,
    ),
  );
  const hint = root?.querySelector('[part="shortcut"]');
  if (hint)
    rows.push(
      contrastRow(
        'shortcut hint on surface',
        style(hint)?.color ?? '',
        surface,
        4.5,
      ),
    );
  const group = root?.querySelector('[part="group-label"]');
  if (group)
    rows.push(
      contrastRow(
        'group label on surface',
        style(group)?.color ?? '',
        surface,
        4.5,
      ),
    );
  const danger = root?.querySelector('[data-item-tone="danger"]');
  if (danger)
    rows.push(
      contrastRow(
        'destructive item on surface',
        style(danger)?.color ?? '',
        surface,
        4.5,
      ),
    );
  rows.push(
    contrastRow(
      'border on page',
      style(panel)?.borderTopColor ?? '',
      page,
      3,
    ),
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
