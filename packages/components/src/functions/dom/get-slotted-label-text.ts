import type { WarButton } from '../../components/button/war-button.js';

/** The text of the light DOM nodes in the default slot. */
export function getSlottedLabelText(host: WarButton): string {
  let text = '';
  for (const node of host.childNodes)
    if (!(node instanceof Element && node.slot)) text += node.textContent ?? '';
  return text.trim();
}
