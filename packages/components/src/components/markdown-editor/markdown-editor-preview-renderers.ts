/** `previewRenderers`: the host page's own HTML for some nodes of the preview. */
import type { MdBlock } from './md-parse.js';
import type { MdRenderOptions } from './md-render-types.js';
import { getMdSanitizedHtml } from './md-sanitize.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

/** What a renderer receives: the default HTML and what the node holds. */
export interface WarMarkdownEditorPreviewNode {
  type: string;
  html: string;
  /** The source of a heading, paragraph or code block; the label of a link. */
  text?: string;
  lang?: string;
  level?: number;
  /** The kind of a callout: note, tip, warning and so on. */
  kind?: string;
  href?: string;
  title?: string;
}

/** Returns HTML, which is sanitized, or undefined to keep the default. */
export type WarMarkdownEditorPreviewRenderer = (
  node: WarMarkdownEditorPreviewNode,
) => string | undefined;

export type WarMarkdownEditorPreviewRenderers = Partial<
  Record<
    | 'heading'
    | 'paragraph'
    | 'code'
    | 'blockquote'
    | 'admonition'
    | 'list'
    | 'table'
    | 'hr'
    | 'link',
    WarMarkdownEditorPreviewRenderer
  >
>;

/** Where the block is in the source, so that a custom block still maps to it. */
const POSITIONS = / data-(?:line|end|sourcepos)="[^"]*"/g;

function getCustomHtml(
  renderer: WarMarkdownEditorPreviewRenderer | undefined,
  node: WarMarkdownEditorPreviewNode,
): string | undefined {
  if (!renderer) return undefined;
  try {
    const out = renderer(node);
    return out === undefined ? undefined : getMdSanitizedHtml(out);
  } catch (error) {
    console.warn(
      `[war-markdown-editor] The ${node.type} preview renderer failed; the default is shown.`,
      error,
    );
    return undefined;
  }
}

function getBlockNode(b: MdBlock, html: string): WarMarkdownEditorPreviewNode {
  const node: WarMarkdownEditorPreviewNode = {
    type: b.t === 'quote' ? 'blockquote' : b.t,
    html,
  };
  if (b.t === 'heading') Object.assign(node, { level: b.level, text: b.raw });
  if (b.t === 'paragraph') node.text = b.raw;
  if (b.t === 'code') Object.assign(node, { lang: b.lang, text: b.text });
  if (b.t === 'admonition')
    Object.assign(node, { kind: b.kind, title: b.title });
  return node;
}

/** The render options that call the host's renderers. */
export function getRendererOptions(
  editor: WarMarkdownEditor,
): Partial<MdRenderOptions> {
  const renderers = editor.previewRenderers;
  if (!renderers) return {};
  return {
    nodeRenderer: (b, html) => {
      const node = getBlockNode(b, html);
      // A `> [!NOTE]` callout is a blockquote in the source.
      const renderer =
        renderers[node.type as keyof WarMarkdownEditorPreviewRenderers] ??
        (b.t === 'admonition' && b.syntax === 'quote'
          ? renderers.blockquote
          : undefined);
      const out = getCustomHtml(renderer, node);
      if (out === undefined) return undefined;
      const at = html.slice(0, html.indexOf('>')).match(POSITIONS);
      return at ? out.replace(/^\s*<[a-z][\w-]*/i, `$&${at.join('')}`) : out;
    },
    linkRenderer: (link, html) =>
      getCustomHtml(renderers.link, {
        type: 'link',
        html,
        href: link.href,
        ...(link.title && { title: link.title }),
        text: html.replace(/<[^>]*>/g, ''),
      }),
  };
}
