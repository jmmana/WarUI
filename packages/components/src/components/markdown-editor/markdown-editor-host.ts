import type { WarMarkdownEditor } from './war-markdown-editor.js';
import type { WarMarkdownEditorLayout } from './markdown-editor-types.js';

/** Private members of WarMarkdownEditor that the split files use. */
export interface MarkdownEditorInternals {
  activeTab: 'source' | 'preview';
  layout: WarMarkdownEditorLayout;
  staleState: boolean;
  direction: 'ltr' | 'rtl';
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean | undefined },
  ) => boolean;
  readonly isMac: boolean;
  renderFeature: (name: string, ...args: unknown[]) => unknown;
}

/** WarMarkdownEditor as the split files see it: its public members plus MarkdownEditorInternals. */
export type MarkdownEditorHost = Pick<
  WarMarkdownEditor,
  keyof WarMarkdownEditor
> &
  MarkdownEditorInternals;

/** Gives the split files typed access to the private members of the markdown editor. */
export function getMarkdownEditorHost(
  element: WarMarkdownEditor,
): MarkdownEditorHost {
  return element as unknown as MarkdownEditorHost;
}
