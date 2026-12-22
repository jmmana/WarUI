import type { WarTooltip } from './war-tooltip.js';

/** Whether the tooltip has no content of its own (the `empty` slot then shows). @exception default-path */
export function isTooltipEmpty(host: WarTooltip): boolean {
  const content =
    host.renderRoot.querySelector<HTMLSlotElement>('slot[name=content]');
  return host.getState().content === '' && !content?.assignedNodes().length;
}

/** Text of the `header` slot and, when the tooltip is empty, of the `empty` slot. */
export function getTooltipSlotText(host: WarTooltip): string {
  const root = host.renderRoot as ParentNode;
  const text = (name: string): string =>
    root
      .querySelector<HTMLSlotElement>(`slot[name=${name}]`)
      ?.assignedNodes({ flatten: true })
      .map((node) => node.textContent ?? '')
      .join(' ')
      .trim() ?? '';
  const empty = host.getState().content === '' ? text('empty') : '';
  return [text('header'), empty].filter(Boolean).join(' ');
}

/** Whether the `empty` slot has content, so an otherwise empty tooltip may still open. */
export function hasTooltipEmptyContent(host: WarTooltip): boolean {
  const slot = (host.renderRoot as ParentNode).querySelector<HTMLSlotElement>('slot[name=empty]');
  return (slot?.assignedNodes().length ?? 0) > 0;
}
