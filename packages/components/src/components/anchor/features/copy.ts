import type { AnchorHost } from '../anchor-host.js';

/** Copies the address of a section to the clipboard and reports the result. */
export async function handleLinkCopy(host: AnchorHost, id: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(host.hrefOf(id));
    host.note = host.getText('copied');
    host.applyInteraction('copy', id);
    return true;
  } catch (error) {
    host.emitValue('error', { id, error: String(error) });
    return false;
  }
}
