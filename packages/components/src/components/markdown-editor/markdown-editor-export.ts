import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorExportOptions } from './markdown-editor-types.js';
import { getRenderOptions } from './markdown-editor-render-options.js';
import { mdEscape } from './md-sanitize.js';
import { mdRenderDoc } from './md-render.js';
import { mdThemeStyles } from './md-styles-theme.js';

/** What only the editor needs, to map the preview back to the source. */
const EDITOR_ATTRIBUTES = [
  'data-line',
  'data-end',
  'data-sourcepos',
  'data-task-line',
];

/** The same render as the preview, so the same sanitising; in a template nothing loads or runs. */
function renderFragment(
  editor: MarkdownEditorHost,
  isMapped: boolean,
): HTMLTemplateElement {
  const options = getRenderOptions(editor, isMapped);
  if (!isMapped) options.positions = undefined;
  const fragment = document.createElement('template');
  fragment.innerHTML = mdRenderDoc(editor.parsed, options).html;
  for (const box of fragment.content.querySelectorAll('.task-checkbox'))
    box.setAttribute('disabled', '');
  if (!isMapped)
    for (const name of EDITOR_ATTRIBUTES)
      for (const el of fragment.content.querySelectorAll(`[${name}]`))
        el.removeAttribute(name);
  return fragment;
}

/** Fetches one picture as a data URL; undefined when it cannot be read in time. */
async function getImageData(
  url: string,
  timeoutMs: number,
): Promise<string | undefined> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    const blob = await response.blob();
    if (!response.ok || !blob.type.startsWith('image/')) return undefined;
    return await new Promise((done, fail) => {
      const reader = new FileReader();
      reader.onload = () => done(reader.result as string);
      reader.onerror = () => fail(new Error('The picture could not be read.'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

/** Puts the pictures inside the HTML; the ones that cannot be read keep their address. */
async function applyImageData(
  editor: MarkdownEditorHost,
  fragment: HTMLTemplateElement,
  timeoutMs: number,
): Promise<void> {
  const failed: string[] = [];
  await Promise.all(
    [...fragment.content.querySelectorAll('img[src]')].map(async (image) => {
      const url = image.getAttribute('src')!;
      if (url.startsWith('data:')) return;
      const data = await getImageData(url, timeoutMs);
      if (data) image.setAttribute('src', data);
      else failed.push(url);
    }),
  );
  if (failed.length) editor.emit('exportwarning', { urls: failed });
}

/** The colour the preview is seen against: its own, or the nearest one behind it. */
function getBackground(from: Element): string {
  for (let el: Element | null = from; el; ) {
    const color = getComputedStyle(el).backgroundColor;
    if (color && color !== 'transparent' && !color.endsWith(', 0)'))
      return color;
    const root = el.getRootNode();
    el = el.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return '';
}

/** The preview's rules, with the host page's theme values written into them. */
function getStyles(editor: MarkdownEditorHost): string {
  const rules = mdThemeStyles.cssText.replace(/:host\b/g, 'body');
  const shown = editor.previewElement ?? editor;
  const computed = getComputedStyle(shown);
  const values = [...new Set(rules.match(/--war-[\w-]+/g))].map((name) => [
    name,
    computed.getPropertyValue(name),
  ]);
  const look = ['color', 'color-scheme', 'font-family', 'font-size']
    .map((name) => [name, computed.getPropertyValue(name)])
    .concat([['background-color', getBackground(shown)]]);
  const declare = (pairs: string[][]) =>
    pairs
      .filter(([, value]) => value?.trim())
      .map(([name, value]) => `${name}: ${value!.trim()};`)
      .join(' ');
  return `:root { ${declare(values)} }
${rules}
body { ${declare(look)} }
.preview { block-size: auto; overflow: visible; }`;
}

/** A whole page around the body, titled after its first heading. */
function getDocument(
  editor: MarkdownEditorHost,
  body: HTMLTemplateElement,
  styles: string,
): string {
  const heading = body.content.querySelector('h1, h2, h3, h4, h5, h6');
  const title = heading?.textContent?.trim() || editor.label || 'Document';
  const lang = editor.lang || document.documentElement.lang || 'en';
  const dir = editor.dir ? ` dir="${mdEscape(editor.dir)}"` : '';
  return `<!doctype html>
<html lang="${mdEscape(lang)}"${dir}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${mdEscape(title)}</title>
${styles}</head>
<body>
<main class="preview">
${body.innerHTML}</main>
</body>
</html>
`;
}

/** The preview as an HTML fragment, or with `standalone` as a whole document. */
export async function getPreviewHtml(
  editor: MarkdownEditorHost,
  options: WarMarkdownEditorExportOptions = {},
): Promise<string> {
  const body = renderFragment(editor, !!options.includeSourceMap);
  if (options.embedImages)
    await applyImageData(editor, body, options.timeoutMs ?? 5000);
  const styles =
    (options.inlineStyles ?? options.standalone)
      ? `<style>\n${getStyles(editor).replace(/<\//g, '<\\/')}\n</style>\n`
      : '';
  return options.standalone
    ? getDocument(editor, body, styles)
    : styles + body.innerHTML;
}
