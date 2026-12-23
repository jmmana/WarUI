export interface ClipboardTextOptions {
  /** Also offered as `text/html` when the browser supports rich clipboard items. */
  html?: string;
  /** Document used for the legacy fallback; defaults to the global one. */
  document?: Document;
}

/** Copies text (and optional HTML) to the clipboard, with a legacy fallback; resolves to whether it worked. */
export async function setClipboardText(
  text: string,
  options: ClipboardTextOptions = {},
): Promise<boolean> {
  const clip = (globalThis as { navigator?: Navigator }).navigator?.clipboard;
  const Item = (globalThis as { ClipboardItem?: typeof ClipboardItem })
    .ClipboardItem;
  try {
    if (clip && options.html !== undefined && Item && clip.write) {
      await clip.write([
        new Item({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([options.html], { type: 'text/html' }),
        }),
      ]);
      return true;
    }
    if (clip?.writeText) {
      await clip.writeText(text);
      return true;
    }
  } catch {
    // Denied or unavailable: try the legacy path below.
  }
  const doc = options.document ?? globalThis.document;
  if (!doc?.body || typeof doc.execCommand !== 'function') return false;
  const area = doc.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  doc.body.append(area);
  area.select();
  try {
    return doc.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
  }
}
