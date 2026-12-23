import type { WarDropdownButtonItem } from './dropdown-button-types.js';

const escape = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string,
  );

/**
 * Server markup for a dropdown button. The entries are `war-menu-item`
 * children, so the element upgrades in place without rendering them twice.
 */
export function renderWarDropdownButtonSsr(
  label: string,
  items: readonly Pick<WarDropdownButtonItem, 'id' | 'label'>[],
): string {
  const entries = items
    .map(
      (item) =>
        `<war-menu-item item-id="${escape(item.id)}">${escape(item.label)}</war-menu-item>`,
    )
    .join('');
  return `<war-dropdown-button label="${escape(label)}">${entries}</war-dropdown-button>`;
}
