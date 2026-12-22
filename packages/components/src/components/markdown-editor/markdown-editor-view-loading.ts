import { loadClassFeature, type WarFeatures } from '../../base/features.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/** Starts loading the preview and rich views, so the pending `updateComplete` waits for them. */
export function loadViews(editor: MarkdownEditorHost): void {
  void loadClassFeature(
    editor.constructor as { features?: WarFeatures },
    'views',
  );
}
