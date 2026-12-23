import { type PropertyDeclarations } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { richTextStyles } from './rte-styles.js';
import { defineFeatures } from '../../base/features.js';
import { RichTextEditorBaseContentProperties } from './rte-base-content-properties.js';
import { RichTextEditorBaseToolbarProperties } from './rte-base-toolbar-properties.js';

/**
 * A schema-driven rich text editor with an immutable document model,
 * deterministic transactions, history and lossless serialization.
 *
 * @tag war-rich-text-editor
 * @fires {CustomEvent} war-ready - The editor mounted.
 * @fires {CustomEvent} war-change - The document changed; detail has value, origin and changed ranges.
 * @fires {CustomEvent} war-selectionchange - The selection moved or the document changed.
 * @fires {CustomEvent} war-transaction - A transaction was applied.
 * @fires {CustomEvent} war-transactionrejected - A transaction was rejected; detail has the reason.
 * @fires {CustomEvent} war-normalize - A repair was applied to the document.
 * @fires {CustomEvent} war-editablechange - The editable, read-only or disabled mode changed.
 * @fires {CustomEvent} war-compositionstart - An IME composition started.
 * @fires {CustomEvent} war-compositionend - An IME composition ended.
 * @fires {CustomEvent} war-attributeerror - A node attribute was invalid.
 * @fires {CustomEvent} war-error - The editor could not load or apply something.
 * @fires {CustomEvent} war-markstatechange - The active state of a mark changed; detail has the state of every mark.
 * @fires {CustomEvent} war-markadjusted - A typed value was limited to the allowed range; detail has the mark, requested and applied value.
 * @fires {CustomEvent} war-markrejected - A mark change was refused; detail has the mark, value and reason.
 * @csspart frame - The bordered frame.
 * @csspart surface - The editable surface.
 */
export class WarRichTextEditor extends RichTextEditorBaseToolbarProperties {
  static override properties: PropertyDeclarations = {
    ...RichTextEditorBaseContentProperties.properties,
    ...RichTextEditorBaseToolbarProperties.properties,
  };

  static formAssociated = true;

  static override styles = [WarElement.styles, ...richTextStyles];

  /** Loaded when a toolbar is configured; `rich-text-editor/full` loads it up front. */
  static override features = defineFeatures({
    toolbar: {
      props: { toolbar: undefined },
      load: () => import('./features/toolbar.js'),
    },
  });
}

defineWarElement('rich-text-editor', WarRichTextEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-rich-text-editor': WarRichTextEditor;
  }
}
