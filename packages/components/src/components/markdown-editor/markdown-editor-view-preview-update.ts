/** Keeps the rendered preview in step with the text. */
import { applyPreviewPatch } from './markdown-editor-preview-patch.js';
import type { PropertyValues } from 'lit';
import { mdRenderDoc } from './md-render.js';
import {
  closePreviewSchedule,
  setPreviewSchedule,
} from './markdown-editor-preview-schedule.js';
import type { MdSanitizeReport } from './md-sanitize.js';
import { getDialectKey } from './markdown-editor-misc.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { setTableWatch } from './markdown-editor-table-region.js';
import { getRenderOptions } from './markdown-editor-render-options.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/** Slug key for the markdown editor. */
function getHeadingSlugKey(editor: MarkdownEditorHost): number {
  const internals = getMarkdownEditorInternals(editor);
  if (!editor.slugify) return 0;
  let id = internals.slugIds.get(editor.slugify);
  if (!id) internals.slugIds.set(editor.slugify, (id = ++internals.slugSeq));
  return id;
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
  const key = getPreviewKey(editor);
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
  setPreviewSchedule(editor, () => {
    const el = editor.previewElement;
    if (el) renderPreviewNow(editor, el, 'update');
  });
  void changed;
}

/** Set stale for the markdown editor. */
export function setStale(editor: MarkdownEditorHost, value: boolean): void {
  if (editor.isStale !== value) editor.isStale = value;
}

export { applyPreviewPatch };

/** Renders under way, and how many each editor has started. */
const rendering = new WeakSet<MarkdownEditorHost>();
const versions = new WeakMap<MarkdownEditorHost, number>();

/** True between `war-previewstart` and the render or the error that ends it. */
export function isRendering(editor: MarkdownEditorHost): boolean {
  return rendering.has(editor);
}

/** What the rendered preview depends on besides the text. */
function getPreviewKey(editor: MarkdownEditorHost): string {
  const internals = getMarkdownEditorInternals(editor);
  return `${getDialectKey(editor)}|${editor.htmlPolicy}|${JSON.stringify(editor.htmlAllowlist ?? {})}|${editor.sanitize}|${editor.linkBase}|${editor.linkTarget}|${editor.linkRel}|${editor.headingIds}|${editor.sourcePositions}|${editor.headingIdPrefix}|${internals.containerVersion}|${getHeadingSlugKey(editor)}|${editor.dir}`;
}

/** Builds the preview from the parsed text and writes what changed. */
function renderPreviewBlocks(editor: MarkdownEditorHost, host: HTMLElement) {
  const report: MdSanitizeReport = {
    removedTags: [],
    removedAttributes: [],
    blockedUrls: [],
    removed: [],
  };
  const out = mdRenderDoc(
    editor.parsed,
    getRenderOptions(editor, true, report),
  );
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
  setTableWatch(host);
  return stats;
}

/** Do render preview for the markdown editor. A failure keeps the last preview. */
export function renderPreviewNow(
  editor: MarkdownEditorHost,
  host: HTMLElement,
  reason: string,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const t0 = performance.now();
  closePreviewSchedule(editor);
  const text = editor.text;
  const version = (versions.get(editor) ?? 0) + 1;
  versions.set(editor, version);
  rendering.add(editor);
  editor.emit('previewstart', { reason, version });
  let failure: { error: unknown } | undefined;
  let stats: ReturnType<typeof renderPreviewBlocks> | undefined;
  try {
    stats = renderPreviewBlocks(editor, host);
  } catch (error) {
    failure = { error };
  }
  rendering.delete(editor);
  // Also after a failure, so that only a change tries again.
  internals.previewTextRendered = text;
  internals.previewKey = getPreviewKey(editor);
  setStale(editor, stats === undefined);
  if (!stats) {
    editor.emit('previewerror', { ...failure, value: text, reason, version });
    return;
  }
  const durationMs = Math.max(0, performance.now() - t0);
  internals.stats = {
    durationMs,
    blocks: stats.total,
    reused: stats.reused,
    rendered: stats.rendered,
    length: text.length,
    changedBlocks: stats.changedBlocks,
  };
  editor.emit('previewrender', { ...internals.stats, reason, version });
  editor.emit('performancemark', {
    name: 'preview-render',
    durationMs,
    blocks: stats.total,
  });
}
