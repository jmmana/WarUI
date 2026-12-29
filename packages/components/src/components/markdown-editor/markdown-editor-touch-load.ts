/** Loads what only a phone or tablet keyboard needs, when one may show up. */
import { loadClassFeature, type WarFeatures } from '../../base/features.js';

/** True when the main pointer is a finger. */
export function isCoarsePointer(): boolean {
  return globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;
}

/** Loads the typing feature on a touch device, or when the host asks for a keyboard behaviour. */
export function loadTypingFeature(editor: Element): void {
  const asked =
    editor.hasAttribute('autocapitalize') ||
    editor.hasAttribute('autocorrect');
  if (asked || isCoarsePointer())
    void loadClassFeature(
      editor.constructor as { features?: WarFeatures },
      'typing',
    );
}
