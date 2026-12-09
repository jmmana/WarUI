import type { WarDropdown } from './war-dropdown.js';

/** Test helpers that work the same in React, Angular, Vue, Blazor and plain tests: they only use the public API. */
export async function openDropdown(drop: WarDropdown): Promise<void> {
  await drop.show('api');
  await drop.updateComplete;
}

/** Labels of the rendered items, in order. */
export function itemLabels(drop: WarDropdown): string[] {
  return [...(drop.shadowRoot?.querySelectorAll('[data-id]') ?? [])].map(
    (node) => node.textContent?.trim() ?? '',
  );
}

/** Opens the panel, activates the item and resolves with the select detail (or `undefined` when blocked). */
export async function chooseItem(
  drop: WarDropdown,
  id: string,
): Promise<{ id: string; value: string } | undefined> {
  await openDropdown(drop);
  let detail: { id: string; value: string } | undefined;
  const on = (event: Event) => {
    detail = (event as CustomEvent<{ id: string; value: string }>).detail;
  };
  drop.addEventListener('war-select', on);
  await drop.activateItem(id);
  drop.removeEventListener('war-select', on);
  return detail;
}
