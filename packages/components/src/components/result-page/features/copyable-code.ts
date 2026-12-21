/**
 * Copyable code (loaded when `copyable-code` is set, or `copyCode()` is called):
 * writes the reference code to the clipboard.
 */
import { getText } from '../result-page-text.js';
import { getResultPageHost } from '../result-page-host.js';
import type { WarResultPageCopyDetail } from '../result-page-types.js';
import type { WarResultPage } from '../war-result-page.js';

/** Copies the reference code with the Clipboard API of the owning window. */
export async function handleCodeCopy(host: WarResultPage): Promise<boolean> {
  const internals = getResultPageHost(host);
  const code = getText(internals.code) || internals.presetConfig?.code || '';
  let isCopied = false;
  try {
    const clipboard = host.ownerDocument.defaultView?.navigator.clipboard;
    if (code && clipboard) {
      await clipboard.writeText(code);
      isCopied = true;
    }
  } catch {
    isCopied = false;
  }
  internals.copied = isCopied;
  internals.emit<WarResultPageCopyDetail>('code-copy', { code, copied: isCopied });
  return isCopied;
}
