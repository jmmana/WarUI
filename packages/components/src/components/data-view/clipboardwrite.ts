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

async function applyAsyncClipboard({ text, html }: ClipboardPayload): Promise<void> {
  const clipboard = navigator.clipboard;
  if (html && typeof ClipboardItem !== 'undefined' && clipboard.write)
    await clipboard.write([
      new ClipboardItem({
        'text/plain': new Blob([text], { type: 'text/plain' }),
        'text/html': new Blob([html], { type: 'text/html' }),
      }),
    ]);
  else await clipboard.writeText(text);
}

/**
 * Copies the payload. False when the page has no way to copy; a write that is
 * refused, or asked without a user gesture, throws.
 */
export async function syncClipboardText(payload: ClipboardPayload): Promise<boolean> {
  const hasApi = !!globalThis.navigator?.clipboard;
  if (globalThis.navigator?.userActivation?.isActive === false) {
    if (!hasApi) return false;
    throw new Error('copying needs a user gesture');
  }
  // Without the Clipboard API the command runs at once, while the gesture still counts.
  if (!hasApi) return applyCopyCommand(payload);
  try {
    await applyAsyncClipboard(payload);
  } catch (error) {
    if (!applyCopyCommand(payload)) throw error;
  }
  return true;
}
