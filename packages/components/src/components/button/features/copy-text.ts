/** Copy to clipboard (`copy-text`, `war-copy`, `war-copyerror`) as the activation. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { setClipboardText } from '../../../functions/data/set-clipboard-text.js';
import { emitButtonEvent } from '../button-host.js';
import type { WarButton } from '../war-button.js';

/** Writes the text to the clipboard and reports the outcome. */
export async function handleCopy(host: WarButton, text: string): Promise<void> {
  const copied = await setClipboardText(text, { document: host.ownerDocument });
  if (copied) {
    emitButtonEvent(host, 'copy', { text });
    return;
  }
  emitButtonEvent(host, 'copyerror', { reason: 'denied' });
  throw new Error('denied');
}

/** Loads the activation feature that runs the copy. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
