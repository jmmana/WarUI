/** Puts text and HTML on the clipboard, with the older copy command as the way back. */

export interface ClipboardPayload {
  text: string;
  html?: string;
}

/**
 * The `copy` command, for pages without the async Clipboard API (not HTTPS) or
 * where it is refused. It needs a user gesture, and answers whether it copied.
 */
function applyCopyCommand({ text, html }: ClipboardPayload): boolean {
  let isFilled = false;
  const fill = (event: ClipboardEvent): void => {
    event.preventDefault();
    event.clipboardData?.setData('text/plain', text);
    if (html) event.clipboardData?.setData('text/html', html);
    isFilled = true;
  };
  // WebKit only copies when something is selected.
  const held = document.createElement('textarea');
  held.value = text;
  held.setAttribute('aria-hidden', 'true');
  held.style.cssText = 'position:fixed;opacity:0';
  const focused = document.activeElement as HTMLElement | null;
  document.body.append(held);
  held.select();
  document.addEventListener('copy', fill, true);
  try {
    return document.execCommand?.('copy') === true && isFilled;
  } finally {
    document.removeEventListener('copy', fill, true);
    held.remove();
    focused?.focus();
  }
}

async function applyAsyncClipboard({ text, html }: ClipboardPayload): Promise<boolean> {
  const clipboard = globalThis.navigator?.clipboard;
  if (!clipboard) return false;
  if (html && typeof ClipboardItem !== 'undefined' && clipboard.write)
    await clipboard.write([
      new ClipboardItem({
        'text/plain': new Blob([text], { type: 'text/plain' }),
        'text/html': new Blob([html], { type: 'text/html' }),
      }),
    ]);
  else await clipboard.writeText(text);
  return true;
}

/** Throws with the reason when nothing could be copied. */
export async function syncClipboardText(payload: ClipboardPayload): Promise<void> {
  if (globalThis.navigator?.userActivation?.isActive === false)
    throw new Error('copying needs a user gesture');
  if (!globalThis.navigator?.clipboard && applyCopyCommand(payload)) return;
  let refused: unknown;
  try {
    if (await applyAsyncClipboard(payload)) return;
  } catch (error) {
    refused = error;
  }
  if (applyCopyCommand(payload)) return;
  throw refused instanceof Error ? refused : new Error('the clipboard is not available');
}
