import type { MarkdownEditorHost } from './markdown-editor-host.js';
import {
  type MdContainerRenderer,
  mdOutline,
  mdRenderDoc,
} from './md-render.js';
import type { MdFrontMatter } from './md-frontmatter.js';
import type {
  WarMarkdownEditorAstNode,
  WarMarkdownEditorAstRoot,
  WarMarkdownEditorAstVisitor,
  WarMarkdownEditorFootnote,
  WarMarkdownEditorOutlineEntry,
} from './markdown-editor-types.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { getRenderOptions } from './markdown-editor-preview.js';
import { mdToAst, mdWalk } from './md-ast.js';

/** The sanitised HTML the preview shows for the current value. */
export function getHTML(editor: MarkdownEditorHost): string {
  return mdRenderDoc(editor.parsed, getRenderOptions(editor, false)).html;
}

/** The headings as a nested outline of { level, text, id, line, children }; line is 1-based. */
export function getOutline(
  editor: MarkdownEditorHost,
): WarMarkdownEditorOutlineEntry[] {
  return mdOutline(editor.parsed, getRenderOptions(editor, false));
}

/** Slug key for the markdown editor. */
export function getHeadingSlugKey(editor: MarkdownEditorHost): number {
  const internals = getMarkdownEditorInternals(editor);
  if (!editor.slugify) return 0;
  let id = internals.slugIds.get(editor.slugify);
  if (!id) internals.slugIds.set(editor.slugify, (id = ++internals.slugSeq));
  return id;
}

/**
 * Registers a renderer for `::: name` containers. It receives { name, args, children, node, position }
 * and returns trusted HTML, or undefined for the default markup. Returns a function that unregisters it.
 */
export function applyContainer(
  editor: MarkdownEditorHost,
  name: string,
  renderer: MdContainerRenderer,
): () => void {
  const internals = getMarkdownEditorInternals(editor);
  internals.containers.set(name, renderer);
  internals.containerVersion++;
  editor.requestUpdate();
  return () => {
    if (internals.containers.get(name) === renderer) {
      internals.containers.delete(name);
      internals.containerVersion++;
      editor.requestUpdate();
    }
  };
}

/** Adds or replaces an admonition type: its default title label and icon key. */
export function applyAdmonitionType(
  editor: MarkdownEditorHost,
  name: string,
  type: { label: string; icon?: string },
): void {
  const internals = getMarkdownEditorInternals(editor);
  internals.adTypes = {
    ...internals.adTypes,
    [name.toLowerCase()]: { label: type.label, icon: type.icon ?? 'info' },
  };
  internals.adVersion++;
  editor.requestUpdate();
}

/** The front matter at the start of the document: { format, raw, data, error }, or null. */
export function getFrontMatter(
  editor: MarkdownEditorHost,
): MdFrontMatter | null {
  const fm = editor.parsed.frontMatter;
  return fm ? { ...fm } : null;
}
