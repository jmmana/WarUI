import type { CopyButtonHost } from './copy-button-host.js';
import { CopyFailure, getToText } from './copy-button-constants.js';
import {
  getSurfaceSelection,
  type SurfaceSelection,
} from '../../functions/dom/get-surface-selection.js';

/** Executes readUrl for WarCopyButton. */
export function getUrl(host: CopyButtonHost): string {
  const doc = host.ownerDocument;
  try {
    const link = new URL(
      host.currentUrl ? doc.location.href : host.url,
      doc.baseURI,
    );
    if (link.protocol !== 'http:' && link.protocol !== 'https:')
      throw new CopyFailure('invalid');
    link.username = '';
    link.password = '';
    for (const name of host.removeParams.split(',')) {
      if (name.trim()) link.searchParams.delete(name.trim());
    }
    for (const [name, value] of Object.entries(host.params ?? {}))
      link.searchParams.set(name, getToText(value));
    if (!host.keepHash) link.hash = '';
    return link.href;
  } catch (error) {
    throw error instanceof CopyFailure
      ? error
      : new CopyFailure('invalid', error);
  }
}
/** Executes readSelection for WarCopyButton. */
export function getSelection(host: CopyButtonHost): string {
  const container = host.for ? host.resolve(host.for) : undefined;
  let selection: Selection | null;
  let ends: SurfaceSelection | Selection | null | undefined;
  try {
    const frame =
      container instanceof HTMLIFrameElement ? container.contentWindow : null;
    const root = (container?.getRootNode() ?? host.getRootNode()) as Document | ShadowRoot;
    selection =
      frame?.getSelection() ??
      (root as { getSelection?: () => Selection | null }).getSelection?.() ??
      host.ownerDocument.getSelection();
    // Safari shows the ends of a selection in a shadow root only this way.
    ends = frame ? selection : getSurfaceSelection(root);
  } catch (error) {
    throw new CopyFailure('denied', error); // cross-origin iframe
  }
  const anchor = ends?.anchorNode;
  const inside =
    !container ||
    container instanceof HTMLIFrameElement ||
    (!!anchor && container.contains(anchor));
  const isCollapsed =
    !ends ||
    (ends.anchorNode === ends.focusNode && ends.anchorOffset === ends.focusOffset);
  return selection && !isCollapsed && inside ? selection.toString() : '';
}
/** Executes cleanCode for WarCopyButton. */
export function getCleanCode(host: CopyButtonHost, text: string): string {
  if (!host.strip && !host.trim) return text;
  let lines = text.split(/\r?\n/);
  const prefix = host.strip;
  if (prefix)
    lines = lines.map((line) =>
      line.startsWith(prefix) ? line.slice(prefix.length) : line,
    );
  if (!host.trim) return lines.join('\n');
  return lines
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}
/** Executes imageBlob for WarCopyButton. */
export function getImageBlob(
  host: CopyButtonHost,
  element: Element,
): Promise<Blob> {
  let canvas: HTMLCanvasElement;
  if (element instanceof HTMLCanvasElement) canvas = element;
  else if (element instanceof HTMLImageElement) {
    canvas = host.ownerDocument.createElement('canvas');
    canvas.width = element.naturalWidth;
    canvas.height = element.naturalHeight;
    canvas.getContext('2d')?.drawImage(element, 0, 0); // tainted images fail in toBlob
  } else return Promise.reject(new CopyFailure('invalid'));
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new CopyFailure('source'))),
        'image/png',
      );
    } catch (error) {
      reject(new CopyFailure('denied', error));
    }
  });
}
