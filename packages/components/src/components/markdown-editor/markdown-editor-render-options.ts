import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { type MdHtmlPolicy, type MdRenderOptions } from './md-render.js';
import { type MdSanitizeReport, mdDefaultProtocols } from './md-sanitize.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { getSourceSpans } from './markdown-editor-scroll.js';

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
    ...getMarkdownEditorInternals(editor).renderOptions,
    protocols: [...new Set([...mdDefaultProtocols, ...schemes])],
  };
}
