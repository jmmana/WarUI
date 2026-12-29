import { getMessage } from './markdown-editor-messages.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { MdBlock } from './md-parse.js';
import type { WarMarkdownEditorMode } from './markdown-editor-types.js';
import { applyCommit } from './markdown-editor-source.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { getRenderOptions } from './markdown-editor-render-options.js';
import type { htmlToMarkdown as HtmlToMarkdown } from './md-html.js';
import { mdEscape } from './md-sanitize.js';
import { mdRenderDoc } from './md-render.js';

/** Render rich for the markdown editor. */
export function renderRich(
  editor: MarkdownEditorHost,
  mode: WarMarkdownEditorMode,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const host = editor.richElement;
  if (mode === 'wysiwyg') void loadToMarkdown();
  if (!host || mode !== 'wysiwyg') {
    internals.richText = undefined;
    return;
  }
  if (internals.richText === editor.text && host.childElementCount > 0) return;
  if (internals.richText === editor.text && editor.text === '') return;
  const lines = editor.text.split('\n');
  const island = (b: MdBlock): string => {
    const src = lines.slice(b.line, b.end).join('\n');
    const editable =
      editor.unsupportedSyntaxStrategy === 'raw-block'
        ? 'plaintext-only'
        : 'false';
    return `<div class="raw-island" data-raw data-line="${b.line}" data-end="${b.end}" contenteditable="${editable}" role="group" aria-label="${mdEscape(getMessage(editor, 'rawBlock', 'Raw markdown block'))}" tabindex="0">${mdEscape(src)}</div>`;
  };
  const out = mdRenderDoc(editor.parsed, {
    ...getRenderOptions(editor),
    html: 'escape',
    linkRenderer: undefined,
    keepAll: true,
    nodeRenderer: (b, rendered) =>
      [
        'html',
        'math',
        'frontmatter',
        'footdef',
        'container',
        'admonition',
        'deflist',
      ].includes(b.t)
        ? island(b)
        : rendered,
  });
  const tpl = document.createElement('template');
  tpl.innerHTML = out.html;
  host.replaceChildren(...tpl.content.children);
  for (const c of host.children) internals.richSnapshots.set(c, c.innerHTML);
  internals.richText = editor.text;
}

/** Handle rich input for the markdown editor. */
export function handleRichInput(editor: MarkdownEditorHost): void {
  const host = editor.richElement;
  if (!host || editor.readOnly) return;
  if (toMarkdownLoaded) handleRichCommit(editor, host, toMarkdownLoaded);
  else
    void loadToMarkdown().then((convert) =>
      handleRichCommit(editor, host, convert),
    );
}

let toMarkdownLoaded: typeof HtmlToMarkdown | undefined;

/** Loads the HTML-to-markdown converter once, when rich mode first renders or is edited. */
function loadToMarkdown(): Promise<typeof HtmlToMarkdown> {
  return import('./md-html.js').then(
    (m) => (toMarkdownLoaded = m.htmlToMarkdown),
  );
}

/** Commits one rich edit once the converter is loaded. */
function handleRichCommit(
  editor: MarkdownEditorHost,
  host: HTMLElement,
  toMarkdown: typeof HtmlToMarkdown,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const next = getRichMarkdown(editor, host, toMarkdown);
  internals.richText = next;
  for (const c of host.children) {
    if (
      !internals.richSnapshots.has(c) ||
      c.innerHTML !== internals.richSnapshots.get(c)
    )
      internals.richSnapshots.set(c, c.innerHTML);
  }
  editor.emit('input', { value: next, composing: false });
  applyCommit(editor, next, 'rich', 'type');
  // Re-key the line mapping on the next render.
  internals.richText = undefined;
}

/** Rebuilds markdown from the rich DOM; blocks that were not touched keep their original text. */
export function getRichMarkdown(
  editor: MarkdownEditorHost,
  host: HTMLElement,
  toMarkdown: typeof HtmlToMarkdown,
): string {
  const source = editor.text.split('\n');
  const chunks: string[] = [];
  let prevEnd: number | undefined;
  let isFirst = true;
  for (const child of host.children) {
    const el = child as HTMLElement;
    const line =
      el.dataset['line'] !== undefined ? Number(el.dataset['line']) : undefined;
    const end =
      el.dataset['end'] !== undefined ? Number(el.dataset['end']) : undefined;
    let piece: string;
    const untouched =
      line !== undefined &&
      getMarkdownEditorInternals(editor).richSnapshots.get(el) ===
        el.innerHTML &&
      !el.hasAttribute('data-dirty');
    if (el.hasAttribute('data-raw'))
      piece =
        el.hasAttribute('data-raw') &&
        el.getAttribute('contenteditable') === 'plaintext-only'
          ? (el.textContent ?? '')
          : source.slice(line ?? 0, end ?? 0).join('\n');
    else if (untouched) piece = source.slice(line, end).join('\n');
    else piece = toMarkdown(el);
    if (isFirst) {
      if (line !== undefined && line > 0)
        chunks.push(source.slice(0, line).join('\n'), '\n');
      isFirst = false;
    } else if (prevEnd !== undefined && line !== undefined && line >= prevEnd) {
      const gap = source.slice(prevEnd, line);
      chunks.push('\n', gap.length ? gap.join('\n') + '\n' : '');
    } else chunks.push('\n\n');
    chunks.push(piece);
    prevEnd = end;
  }
  let result = chunks.join('');
  if (prevEnd !== undefined && prevEnd < source.length) {
    const tail = source.slice(prevEnd).join('\n');
    result += `\n${tail}`;
  }
  return result;
}

/** Handle rich key for the markdown editor. */
export function handleRichKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  const internals = getMarkdownEditorInternals(editor);
  if (event.key === 'Escape') {
    internals.escapeArmed = true;
    return;
  }
  const mod = event.ctrlKey || event.metaKey;
  if (
    mod &&
    !event.altKey &&
    !event.shiftKey &&
    (event.key === 'b' || event.key === 'i')
  ) {
    event.preventDefault();
    if (editor.readOnly) return;
    const cmd = event.key === 'b' ? 'bold' : 'italic';
    const doc = document as Document & {
      execCommand?: (c: string) => boolean;
    };
    if (typeof doc.execCommand === 'function') doc.execCommand(cmd);
    internals.richStatus = getMessage(editor, cmd, `${cmd} toggled`);
    editor.requestUpdate();
    handleRichInput(editor);
    return;
  }
  internals.escapeArmed = false;
}
