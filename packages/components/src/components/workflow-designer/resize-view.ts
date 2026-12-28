/** The handles of a selected step; the keyboard has resize mode instead. */
import { html, nothing } from 'lit';
import { RESIZE_HANDLES } from '@warlockcode/warui-core/diagram/transform';
import type { WorkflowStep } from '@warlockcode/warui-core/workflow-designer/types';
import { isResizable } from './resize-commands.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** Renders the handles of a step that may be resized now. */
export function renderResizers(host: WarWorkflowDesigner, step: WorkflowStep) {
  if (!host.selectedIds.includes(step.id) || !isResizable(host, step.id))
    return nothing;
  const shown = host.options.resizeHandles ?? 'all';
  const handles = RESIZE_HANDLES.filter(
    (side) => shown === 'all' || (side.length === 2) === (shown === 'corners'),
  );
  return handles.map(
    (side) =>
      html`<span
        class=${`resizer ${side}`}
        data-handle=${side}
        aria-hidden="true"
        @click=${(event: Event) => event.stopPropagation()}
        @dblclick=${(event: Event) => event.stopPropagation()}
      ></span>`,
  );
}
