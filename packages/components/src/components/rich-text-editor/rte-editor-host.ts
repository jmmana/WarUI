import type { WarRichTextEditor } from './war-rich-text-editor.js';

/** Protected members of WarRichTextEditor used by split modules. */
export interface RichTextEditorHostAccess {
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit(name: string, detail?: unknown): boolean;
}

/** WarRichTextEditor as seen by the split modules. */
export type RichTextEditorHost = Pick<WarRichTextEditor, keyof WarRichTextEditor> & RichTextEditorHostAccess;

/** Gives split modules typed access to WarRichTextEditor members. */
export function getRichTextEditorHost(element: object): RichTextEditorHost {
  return element as unknown as RichTextEditorHost;
}
