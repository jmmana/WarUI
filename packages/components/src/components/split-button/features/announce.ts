/**
 * Spoken status when the primary action changes or work is busy.
 * Roadmap IDs: none in source (announceChanges, announceTemplate).
 */
import type { WarSplitButton } from '../war-split-button.js';

export function selected(host: WarSplitButton, previous: unknown): void {
  if (host.announceChanges && previous !== undefined)
    (host as unknown as { spoken: string }).spoken =
      host.announceTemplate.replace(
        '{label}',
        host.selectedItem?.label ?? host.selectedItemId,
      );
}
