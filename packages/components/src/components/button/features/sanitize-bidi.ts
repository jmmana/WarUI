/** Bidi control sanitising (`sanitize-bidi`: `strip`, `balance`) of the slotted label text. */
import type { WarFeatureController } from '../../../base/features.js';
import { applyListeners, emitButtonEvent } from '../button-host.js';
import { sanitizeBidi } from '../button-strings.js';
import type { WarButton } from '../war-button.js';

/** Neutralises bidi controls in the slotted text and reports what changed. */
export function applyBidiSanitizing(host: WarButton, slot: HTMLSlotElement): void {
  const mode = host.sanitizeBidi;
  if (mode === 'off') return;
  let removed = 0;
  const kinds = new Set<string>();
  for (const node of slot.assignedNodes({ flatten: true })) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent) continue;
    const result = sanitizeBidi(node.textContent, mode);
    if (result.text === node.textContent) continue;
    node.textContent = result.text;
    removed += result.removed;
    for (const kind of result.kinds) kinds.add(kind);
  }
  if (removed > 0 || kinds.size > 0)
    emitButtonEvent(host, 'bidisanitize', { removed, kinds: [...kinds] });
}

/** Sanitises the label on every slot change and when the mode changes. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated(changed) {
      const slot = host.renderRoot?.querySelector<HTMLSlotElement>(
        '[part=label] slot:not([name])',
      );
      if (!slot) return;
      applyListeners(slot, 'sanitizeBidi', {
        slotchange: () => applyBidiSanitizing(host, slot),
      });
      if (changed.has('sanitizeBidi')) applyBidiSanitizing(host, slot);
    },
  };
}
