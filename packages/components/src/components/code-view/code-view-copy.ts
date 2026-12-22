import type { CodeViewHost } from './code-view-host.js';
import type {
  WarCodeViewCopyDetail,
  WarCodeViewCopySource,
} from './code-view-types.js';
import { getEngine } from './code-view-engine.js';
import { stripReplPrompts } from './code-view-constants.js';
import { getHighlightedHtml } from './code-view-content.js';
import { getLineAnchor } from './code-view-navigation.js';
import { getSqlOptions } from './code-view-tokens.js';
import {
  stripInvisible,
  toMarkdownFence,
} from './code-view-constants.js';

/** Writes the text (or the highlighted html) to the clipboard; resolves `false` on failure. */
async function applyClipboardWrite(
  host: CodeViewHost,
  source: WarCodeViewCopySource,
  text: string,
): Promise<boolean> {
  try {
    const win = host.ownerDocument.defaultView;
    const Item = (win as unknown as { ClipboardItem?: typeof ClipboardItem })
      ?.ClipboardItem;
    if (source === 'html' && Item && win?.navigator.clipboard.write) {
      await win.navigator.clipboard.write([
        new Item({
          'text/html': new Blob([getHighlightedHtml(host)], {
            type: 'text/html',
          }),
          'text/plain': new Blob([text], { type: 'text/plain' }),
        }),
      ]);
    } else await win?.navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Copies the text chosen by `copy-source` to the clipboard. Resolves `false` when blocked or failed. */
export async function handleCopy(
  host: CodeViewHost,
  options: { lines?: readonly [number, number] } = {},
): Promise<boolean> {
  const source = host.copySource;
  if (source === 'image' && !options.lines) {
    const r = await handleCopyImage(host);
    return r !== 'unavailable';
  }
  let text = options.lines
    ? host.getLinesText(options.lines)
    : handleCopyText(host, source);
  if (host.copyTransform) {
    try {
      text = String(host.copyTransform(text, source));
    } catch (error) {
      host.emit('code-view-render-error', { source: 'copyTransform', error });
    }
  }
  if (
    !host.emit<WarCodeViewCopyDetail>(
      'code-view-copy',
      { text, source },
      { cancelable: true },
    )
  )
    return false;
  const isOk = await applyClipboardWrite(host, source, text);
  host._copied = isOk;
  host.live.announce(isOk ? host.msg.copied : host.msg.copyFailed);
  clearTimeout(host.copyTimer);
  if (isOk) host.copyTimer = setTimeout(() => (host._copied = false), 2000);
  return isOk;
}

/** Copies the lines selected in the gutter. */
export function handleCopySelectedLines(host: CodeViewHost): Promise<boolean> {
  return host._sel
    ? handleCopy(host, { lines: host._sel })
    : Promise.resolve(false);
}

/** On gutter click for the code view. */
export function handleGutterClick(host: CodeViewHost, e: MouseEvent): void {
  const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('.gutter');
  const line = Number(el?.closest<HTMLElement>('.line')?.dataset['line']);
  if (!el || !Number.isFinite(line)) return;
  if (!host.lineSelect) {
    host.emit('code-view-line-click', {
      line,
      anchor: getLineAnchor(host, line),
      shift: e.shiftKey,
    });
    return;
  }
  const anchor = host._sel ? host._sel[0] : line;
  const range: readonly [number, number] =
    e.shiftKey && host._sel
      ? [Math.min(anchor, line), Math.max(anchor, line)]
      : [line, line];
  host._sel = range;
  host.emit('code-view-line-click', {
    line,
    range,
    anchor: getLineAnchor(host, line),
    shift: e.shiftKey,
  });
}

/**
 * Draws the visible code to a PNG with the current theme and copies it (or downloads it when the
 * clipboard cannot take images). The drawing module loads on first use; nothing is requested from the network.
 */
export async function handleCopyImage(
  host: CodeViewHost,
  options: { padding?: number; scale?: number; download?: boolean } = {},
): Promise<'copied' | 'downloaded' | 'unavailable'> {
  if (
    !host.emit(
      'code-view-copy',
      { text: host.visible, source: 'image' },
      { cancelable: true },
    )
  )
    return 'unavailable';
  try {
    const mod = await import('./code-view-image.js');
    const lines = host.rawLines.map((text, i) => ({
      text,
      tokens: host.tokenCache.lines[i] ?? [],
    }));
    const r = await mod.handleCodeImageExport(host, lines, {
      ...options,
      lineNumbers: host.lineNumbers,
      startLine: Math.floor(Number(host.startLine)) || 1,
      fileName: `${host.downloadName || 'code'}.png`,
    });
    host.emit('code-view-copied', { source: 'image', result: r });
    return r;
  } catch (error) {
    host.emit('code-view-render-error', { source: 'image', error });
    return 'unavailable';
  }
}

/** Text that `copy()` would write for a source; hidden and bidirectional characters are never copied. */
export function handleCopyText(
  host: CodeViewHost,
  source: WarCodeViewCopySource = host.copySource,
): string {
  return stripInvisible(handleCopyRaw(host, source));
}

/** Copy raw for the code view. */
export function handleCopyRaw(
  host: CodeViewHost,
  source: WarCodeViewCopySource,
): string {
  if (source === 'markdown')
    return toMarkdownFence(host.visible, host.langDef.id);
  if (source === 'after') return host.visible;
  if (source === 'before')
    return host.fmtDiffInfo?.original ?? host.compareTo ?? host.visible;
  if (source === 'raw') return host.code || host._child;
  if (source === 'formatted') {
    const r = getEngine(host)?.tryFormatSql(host.code, getSqlOptions(host));
    return r?.ok ? r.text : host.code;
  }
  return host.stripPrompts && host.langDef.id === 'python'
    ? stripReplPrompts(host.visible)
    : host.visible;
}

/** Offers the visible text as a file; returns the file name used (CODEV-A15-F09). */
export function handleDownload(host: CodeViewHost): string | null {
  const ext = host.langDef.family === 'sql' ? 'sql' : 'txt';
  const base = (host.downloadName || host.fileName || 'code').replace(
    /[\\/:*?"<>|\u0000-\u001f]/g,
    '_',
  );
  const filename = /\.[A-Za-z0-9]{1,8}$/.test(base) ? base : `${base}.${ext}`;
  const text = handleCopyText(host, 'visible');
  if (
    !host.emit('code-view-download', { filename, text }, { cancelable: true })
  )
    return null;
  try {
    const doc = host.ownerDocument;
    const url = URL.createObjectURL(
      new Blob([text], { type: 'text/plain;charset=utf-8' }),
    );
    const a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    doc.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    host.emit('code-view-render-error', { source: 'download', error });
  }
  return filename;
}
