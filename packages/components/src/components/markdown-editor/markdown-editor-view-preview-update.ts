/** Keeps the rendered preview in step with the text. */
import type { PropertyValues } from 'lit';
import { mdRenderDoc } from './md-render.js';
import type { MdSanitizeReport } from './md-sanitize.js';
import { getDialectKey } from './markdown-editor-misc.js';
import { getHeadingSlugKey } from './markdown-editor-content.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { getRenderOptions } from './markdown-editor-render-options.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/** Render preview for the markdown editor. */
export function renderPreview(
  editor: MarkdownEditorHost,
  changed: PropertyValues,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const host = editor.previewElement;
  if (!host) {
    internals.previewTextRendered = undefined;
    return;
  }
  const key = `${getDialectKey(editor)}|${editor.htmlPolicy}|${JSON.stringify(editor.htmlAllowlist ?? {})}|${editor.sanitize}|${editor.linkBase}|${editor.linkTarget}|${editor.linkRel}|${editor.headingIds}|${editor.sourcePositions}|${editor.headingIdPrefix}|${internals.containerVersion}|${getHeadingSlugKey(editor)}|${editor.dir}`;
  const text = editor.text;
  const dirty =
    internals.previewTextRendered !== text ||
    internals.previewKey !== key ||
    (host.childElementCount === 0 && text !== '');
  if (!dirty) return;
  const strategy = editor.previewUpdate;
  const first =
    internals.previewTextRendered === undefined || internals.previewKey !== key;
  if (first || strategy === 'immediate') {
    renderPreviewNow(editor, host, 'update');
    return;
  }
  if (strategy === 'manual') {
    setStale(editor, true);
    return;
  }
  setStale(editor, true);
  clearTimeout(internals.previewTimer);
  const run = (): void => {
    const el = editor.previewElement;
    if (el) renderPreviewNow(editor, el, 'update');
  };
  if (strategy === 'idle' && typeof requestIdleCallback === 'function')
    internals.previewTimer = setTimeout(() => requestIdleCallback(run), 0);
  else
    internals.previewTimer = setTimeout(
      run,
      Math.max(0, editor.previewDebounceMs),
    );
  void changed;
}

/** Set stale for the markdown editor. */
export function setStale(editor: MarkdownEditorHost, value: boolean): void {
  if (editor.isStale !== value) editor.isStale = value;
}

/** Do render preview for the markdown editor. */
export function renderPreviewNow(
  editor: MarkdownEditorHost,
  host: HTMLElement,
  reason: string,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  clearTimeout(internals.previewTimer);
  const text = editor.text;
  const doc = editor.parsed;
  const report: MdSanitizeReport = {
    removedTags: [],
    removedAttributes: [],
    blockedUrls: [],
    removed: [],
  };
  const out = mdRenderDoc(doc, getRenderOptions(editor, true, report));
  if (report.removed?.length)
    editor.emit('htmlsanitized', { removed: [...report.removed] });
  const stats = applyPreviewPatch(
    editor,
    host,
    out.html,
    editor.incrementalPreview,
  );
  if (editor.dir === 'auto')
    for (const c of host.children) c.setAttribute('dir', 'auto');
  internals.previewTextRendered = text;
  internals.previewKey = `${getDialectKey(editor)}|${editor.htmlPolicy}|${JSON.stringify(editor.htmlAllowlist ?? {})}|${editor.sanitize}|${editor.linkBase}|${editor.linkTarget}|${editor.linkRel}|${editor.headingIds}|${editor.sourcePositions}|${editor.headingIdPrefix}|${internals.containerVersion}|${getHeadingSlugKey(editor)}|${editor.dir}`;
  setStale(editor, false);
  const durationMs =
    typeof performance !== 'undefined' ? performance.now() - t0 : 0;
  internals.stats = {
    durationMs,
    blocks: stats.total,
    reused: stats.reused,
    rendered: stats.rendered,
    length: text.length,
  };
  editor.emit('previewrender', {
    ...internals.stats,
    reason,
  });
  editor.emit('performancemark', {
    name: 'preview-render',
    durationMs,
    blocks: stats.total,
  });
}

/** Replaces only the blocks whose markup changed. */
export function applyPreviewPatch(
  editor: MarkdownEditorHost,
  host: HTMLElement,
  htmlText: string,
  incremental: boolean,
): { total: number; reused: number; rendered: number } {
  const tpl = document.createElement('template');
  tpl.innerHTML = htmlText;
  const next = [...tpl.content.children];
  if (!incremental) {
    host.replaceChildren(...next);
    return { total: next.length, reused: 0, rendered: next.length };
  }
  const strip = (el: Element): string =>
    el.outerHTML.replace(/ data-(?:line|end)="\d+"/g, '');
  const cur = [...host.children];
  let reused = 0;
  let rendered = 0;
  next.forEach((n, i) => {
    const c = cur[i];
    if (c && strip(c) === strip(n)) {
      for (const a of ['data-line', 'data-end']) {
        const v = n.getAttribute(a);
        if (v !== null && c.getAttribute(a) !== v) c.setAttribute(a, v);
      }
      reused++;
    } else if (c) {
      c.replaceWith(n);
      rendered++;
    } else {
      host.append(n);
      rendered++;
    }
  });
  for (const c of cur.slice(next.length)) c.remove();
  return { total: next.length, reused, rendered };
}
