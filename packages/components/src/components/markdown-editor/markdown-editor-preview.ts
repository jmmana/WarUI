import type { MarkdownEditorHost } from './markdown-editor-host.js';
import {
  type MdHtmlPolicy,
  type MdRenderOptions,
  mdRenderDoc,
} from './md-render.js';
import { type MdSanitizeReport, mdDefaultProtocols } from './md-sanitize.js';
import type { PropertyValues } from 'lit';
import type { WarMarkdownEditorPreviewStats } from './markdown-editor-types.js';
import { focusPane } from './markdown-editor-layout.js';
import { getDialectKey } from './markdown-editor-misc.js';
import { getHeadingSlugKey } from './markdown-editor-content.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import {
  getSourceSpans,
  resolvePreviewToSource,
} from './markdown-editor-scroll.js';
import { setSelection, setValue } from './markdown-editor-value.js';

/** Render options value for the markdown editor. */
export function getRenderOptions(
  editor: MarkdownEditorHost,
  lines: boolean = true,
  report?: MdSanitizeReport,
): MdRenderOptions {
  const policy: MdHtmlPolicy =
    editor.htmlPolicy === 'allow' && editor.sanitize
      ? 'sanitize'
      : editor.htmlPolicy;
  const schemes = editor.parsed.dialect.options.autolinks.protocols
    .map((p) => `${p.replace(/:$/, '').toLowerCase()}:`)
    .filter((p) => !/^(javascript|data|vbscript):$/.test(p));
  return {
    html: policy,
    lines,
    baseUrl: editor.linkBase || undefined,
    linkTarget: editor.linkTarget || undefined,
    headingIds: editor.headingIds,
    positions: editor.sourcePositions ? getSourceSpans(editor) : undefined,
    headingIdPrefix: editor.headingIdPrefix || undefined,
    slugify: editor.slugify,
    linkRel: editor.linkRel,
    allowlist: editor.htmlAllowlist,
    containers: getMarkdownEditorInternals(editor).containers,
    report,
    protocols: [...new Set([...mdDefaultProtocols, ...schemes])],
  };
}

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
  if (editor.staleState !== value) editor.staleState = value;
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

/**
 * Flips the task checkbox on a 1-based source line by editing exactly one character.
 * Returns the new state, or undefined when the line holds no task item or the editor is read-only.
 */
export function toggleTask(
  editor: MarkdownEditorHost,
  line: number,
): boolean | undefined {
  const lines = editor.text.split('\n');
  const src = lines[line - 1];
  if (src === undefined) return undefined;
  const m =
    /^((?:[ \t]*>)*[ \t]*(?:[-*+]|\d{1,9}[.)])[ \t]+\[)([ xX])\](.*)$/.exec(
      src,
    );
  if (!m || !editor.parsed.dialect.taskLists) return undefined;
  if (editor.readOnly || editor.disabled) {
    editor.emit('editattempt', { type: 'tasktoggle' });
    return undefined;
  }
  const checked = m[2] === ' ';
  const col = m[1]!.length;
  lines[line - 1] =
    `${src.slice(0, col)}${checked ? 'x' : ' '}${src.slice(col + 1)}`;
  setValue(editor, lines.join('\n'), 'api');
  editor.emit('tasktoggle', { line, checked, text: m[3]!.trim() });
  return checked;
}

/** Handle preview click for the markdown editor. */
export function handlePreviewClick(
  editor: MarkdownEditorHost,
  event: MouseEvent,
): void {
  const box = (event.target as Element | null)?.closest?.<HTMLInputElement>(
    'input[data-task-line]',
  );
  if (box) {
    const line = Number(box.getAttribute('data-task-line'));
    if (toggleTask(editor, line) === undefined) event.preventDefault();
    return;
  }
  const a = (event.target as Element | null)?.closest?.('a');
  if (!a) return;
  const href = a.getAttribute('href') ?? '';
  const proceed = editor.emit(
    'linkclick',
    { href, text: a.textContent ?? '', event },
    { cancelable: true },
  );
  if (!proceed) event.preventDefault();
}

/** Handle preview dbl click for the markdown editor. */
export function handlePreviewDblClick(
  editor: MarkdownEditorHost,
  event: MouseEvent,
): void {
  const range = resolvePreviewToSource(editor, event.target as Element | null);
  if (!range) return;
  const element = (event.target as Element).closest<HTMLElement>(
    '[data-line]',
  )!;
  const proceed = editor.emit(
    'previewactivate',
    { element, range, event },
    { cancelable: true },
  );
  if (proceed && editor.jumpToSource) {
    setSelection(editor, range.start.offset);
    focusPane(editor, 'source');
  }
}
