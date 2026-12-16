/** Copy to clipboard (`copy-text`, `war-copy`, `war-copyerror`) as the activation. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent } from '../button-host.js';
import type { WarButton } from '../war-button.js';

/** Writes the text to the clipboard and reports the outcome. */
export function setClipboardText(host: WarButton, text: string): Promise<void> {
  const write =
    host.ownerDocument.defaultView?.navigator.clipboard?.writeText(text);
  return (write ?? Promise.reject(new Error('unavailable'))).then(
    () => {
      emitButtonEvent(host, 'copy', { text });
    },
    (error: unknown) => {
      emitButtonEvent(host, 'copyerror', {
        reason: error instanceof Error ? error.message : 'denied',
      });
      throw error;
    },
  );
}

/** Loads the activation feature that runs the copy. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
