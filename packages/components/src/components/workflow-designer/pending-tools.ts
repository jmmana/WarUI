/**
 * The toolbar while the editing code is on its way: the same buttons, disabled,
 * and the palette's space, so nothing moves when the real ones arrive.
 */
import { html, nothing } from 'lit';
import { renderViews } from './outline-view.js';
import type { Translate } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const COMMANDS = [
  'workflowUndo',
  'workflowRedo',
  'workflowCopy',
  'workflowCutButton',
  'workflowPaste',
  'workflowDelete',
] as const;

const SELECTION = [
  'workflowSelectAll',
  'workflowInvertSelection',
  'workflowClearSelection',
] as const;

/** Renders the disabled toolbar and the empty space of the palette. */
export function renderPendingTools(host: WarWorkflowDesigner, t: Translate) {
  const isEditable = !host.isLocked;
  return html`<div
      class="toolbar"
      part="toolbar"
      role="group"
      aria-label=${t('workflowToolbar')}
    >
      ${
        isEditable
          ? COMMANDS.map(
              (key) => html`<button type="button" disabled>${t(key)}</button>`,
            )
          : nothing
      }
      ${
        isEditable && host.options.multiSelect !== false
          ? SELECTION.map(
              (key) => html`<button type="button" disabled>${t(key)}</button>`,
            )
          : nothing
      }
      <span class="spacer"></span>${renderViews(host, t)}<slot
        name="toolbar"
      ></slot>
    </div>
    ${isEditable ? html`<div class="palette-space"></div>` : nothing}`;
}
