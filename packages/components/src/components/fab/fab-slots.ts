import type { FabHost } from './fab-host.js';

/** Handles handleSlotChange callback for WarFab. */
export function handleSlotChange(host: FabHost, event: Event): void {
  const slot = event.target as HTMLSlotElement;
  const name = slot.name || 'content';
  const filled = slot
    .assignedNodes({ flatten: true })
    .some((node) => node.nodeType !== 3 || (node.textContent ?? '').trim());
  const next = new Set(host.slotted);
  if (filled) next.add(name);
  else next.delete(name);
  if (next.size !== host.slotted.size) host.slotted = next;
}
