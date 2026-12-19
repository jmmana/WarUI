import { findItem } from '../dropdown/dropdown-model.js';
import type { WarDropdownItem } from '../dropdown/war-dropdown.js';
import type { WarDropdownButton } from './war-dropdown-button.js';

/** Carries the host's accessible name and description to the button. */
export function applyTriggerName(element: WarDropdownButton): void {
  const button = element.renderRoot.querySelector<HTMLElement>(
    element.split ? '[part="primary-button"]' : '[part~="trigger-button"]',
  );
  if (!button) return;
  const root = element.getRootNode() as Document | ShadowRoot;
  const textOf = (ids: string | null) =>
    ids
      ?.split(/\s+/)
      .map((id) => root.querySelector(`#${CSS.escape(id)}`)?.textContent)
      .join(' ')
      .trim();
  const name =
    textOf(element.getAttribute('aria-labelledby')) ||
    element.getAttribute('aria-label') ||
    (element.iconOnly ? element.label : '');
  const description =
    textOf(element.getAttribute('aria-describedby')) ||
    element.getAttribute('aria-description');
  if (name) button.setAttribute('aria-label', name);
  else if (!element.split) button.removeAttribute('aria-label');
  if (description) button.setAttribute('aria-description', description);
}

/** Colors the icon cell of each entry by the palette entry of its group. */
export function applyGroupPalette(
  element: WarDropdownButton,
  source: readonly WarDropdownItem[],
): void {
  if (!element.palette?.length) return;
  const groups = [...new Set(source.map((item) => item.group ?? ''))];
  for (const node of element.renderRoot.querySelectorAll<HTMLElement>(
    '[part~="item"]',
  )) {
    const item = findItem(source, node.dataset.id ?? '');
    const icon = node.querySelector<HTMLElement>('[part="icon-cell"]');
    if (item && icon)
      icon.style.color =
        element.palette[
          groups.indexOf(item.group ?? '') % element.palette.length
        ]!;
  }
}
