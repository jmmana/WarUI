import type { WarSpeedDial } from './war-speed-dial.js';
import type { WarSpeedDialAction } from './speed-dial-types.js';

/** Puts reversed order and intent colours on the rendered actions. */
export function applyActionOrder(host: Pick<WarSpeedDial, 'shadowRoot' | 'reverseActions' | 'actions'>): void {
  const list =
    host.shadowRoot?.querySelector<HTMLElement>('[part~="actions"]');
  if (list) list.toggleAttribute('data-reverse', host.reverseActions);
  const actions = (host.actions ?? []) as readonly WarSpeedDialAction[];
  host.shadowRoot
    ?.querySelectorAll<HTMLElement>('[data-action]')
    .forEach((node, index) => {
      const action = actions.find(
        (entry) => (entry?.id ?? entry?.label) === node.dataset['id'],
      );
      if (action?.color) node.dataset['intent'] = action.color;
      else delete node.dataset['intent'];
      const row = node.closest<HTMLElement>('li') ?? node;
      row.style.order = host.reverseActions ? String(-index) : '';
    });
}
