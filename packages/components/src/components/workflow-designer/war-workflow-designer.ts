import { html, nothing } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer';
import { readWorkflow } from '@warlockcode/warui-core/workflow-designer/read';
import {
  defineFeatures,
  loadFeature,
  renderFeature,
} from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createWidthWatcher } from '../../base/size-watch.js';
import { WarElement } from '../../base/war-element.js';
import { WorkflowDesignerCommands } from './designer-commands.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { renderOutline } from './outline-view.js';
import { syncSelection } from './selection-state.js';
import { renderPendingTools } from './pending-tools.js';
import type { Translate } from './texts.js';
import { workflowStyles } from './workflow-styles.js';

registerMessages('workflowDesigner', 'en', en);

/** Below this width the outline replaces the canvas and the panels stack. */
const NARROW_WIDTH = 640;
const watchWidth = createWidthWatcher();

/**
 * A designer of automation and approval flows: a palette of step types, a
 * canvas with automatic layout, a properties panel, validation and a run view.
 * It never runs the flow. Spanish texts: `@warlockcode/warui/locales/es`.
 * An element slotted as `editor-{type}` replaces the generated property fields
 * of the selected step of that type.
 * @tag war-workflow-designer
 *
 * @slot toolbar - Buttons of the application, at the end of the toolbar.
 * @csspart toolbar - Undo, redo, clipboard and view buttons.
 * @csspart palette - The step types to add.
 * @csspart palette-item - One step type.
 * @csspart main - The canvas or the outline.
 * @csspart outline - The ordered list of steps.
 * @csspart step - One step, in the outline and on the canvas.
 * @csspart status - The run status of a step.
 * @csspart properties - The panel of the selected step.
 * @csspart problems - The list of problems.
 * @cssprop --war-workflow-designer-guide - Colour of an alignment guide.
 * @cssprop --war-workflow-designer-height - Height of the designer. 36rem by default.
 * @cssprop --war-workflow-designer-running - Colour of a running step.
 * @cssprop --war-workflow-designer-done - Colour of a finished step.
 * @cssprop --war-workflow-designer-failed - Colour of a failed step.
 * @fires {CustomEvent<{value: WorkflowValue, previous: WorkflowValue, reason: WorkflowChangeReason}>} war-change - Cancelable; the user or a method is about to change the flow.
 * @fires {CustomEvent<{value: WorkflowValue}>} war-value-change - The flow changed.
 * @fires {CustomEvent<{stepIds: string[], connectionId: string | null}>} war-select - The selection changed.
 * @fires {CustomEvent<{added: string[], removed: string[], current: string[], source: 'user' | 'api'}>} war-selection-change - The selection changed, or a controlled one is asked to.
 * @fires {CustomEvent<{problems: WorkflowProblem[]}>} war-problems - The list of problems changed.
 * @fires {CustomEvent<{ids: string[], policy?: string, blocked?: string}>} war-before-node-delete - Cancelable; steps are about to be deleted, or `block` refused them.
 * @fires {CustomEvent<{nodeIds: string[], edgeIds: string[]}>} war-elements-deleted - Steps and connections were deleted.
 * @fires {CustomEvent<{edges: WorkflowConnection[]}>} war-edges-bridged - The `bridge` policy joined neighbours.
 * @fires {CustomEvent<{ids: string[]}>} war-cut - Steps were cut to the clipboard.
 * @fires {CustomEvent<{id: string}>} war-label-edit-start - The label editor opened.
 * @fires {CustomEvent<{id: string, label: string, previous: string}>} war-label-edit-commit - A label changed.
 * @fires {CustomEvent<{id: string}>} war-label-edit-cancel - The editor closed without a change.
 * @fires {CustomEvent<{undo: number, redo: number}>} war-history-change - An edit was recorded, undone or redone.
 * @fires {CustomEvent<{ids: string[]}>} war-copy - Steps were copied to the clipboard.
 * @fires {CustomEvent<{ids: Record<string, string>}>} war-paste - Steps were pasted: each original id and its new one.
 * @fires {CustomEvent<{ids: string[]}>} war-move-start - A drag passed its threshold.
 * @fires {CustomEvent<{ids: string[], delta: {x: number, y: number}}>} war-move - The dragged steps are at this distance.
 * @fires {CustomEvent<{delta: {x: number, y: number}, positions: Record<string, {x: number, y: number}>}>} war-move-end - Steps were moved.
 * @fires {CustomEvent<{ids: string[], locked: boolean}>} war-lock-change - Steps were locked or unlocked.
 * @fires {CustomEvent<{ids: string[], command: string, zIndex: Record<string, number>}>} war-z-order-change - Steps changed their stacking order.
 * @fires {CustomEvent<{id: string, size: {width: number, height: number}, position: {x: number, y: number}}>} war-resize-start - A resize began.
 * @fires {CustomEvent<{id: string, size: {width: number, height: number}, position: {x: number, y: number}}>} war-resize - A resize is at this size.
 * @fires {CustomEvent<{id: string, size: {width: number, height: number}, position: {x: number, y: number}}>} war-resize-end - A step was resized.
 * @fires {CustomEvent<{kind: string, ids: string[], reason: 'escape' | 'api' | 'external'}>} war-manipulation-cancel - A gesture was dropped with no edit.
 * @fires {CustomEvent<{id: string, from: string | null, to: string | null, waypoints: {x: number, y: number}[]}>} war-edge-route-change - A connection was reshaped or reconnected.
 * @fires {CustomEvent<{x: number, y: number}>} war-marquee-start - A rectangle is being drawn from this point.
 * @fires {CustomEvent<{ids: string[], rect: {x: number, y: number, width: number, height: number}}>} war-marquee-end - What the rectangle covered.
 * @fires {CustomEvent<{focusedId: string | null, previous: string | null}>} war-focus-change - The keyboard focus moved between steps.
 * @fires {CustomEvent<{label: string}>} war-transaction-commit - A transaction was recorded.
 * @fires {CustomEvent<{label: string}>} war-transaction-rollback - A transaction was undone.
 */
export class WarWorkflowDesigner extends WorkflowDesignerCommands {
  static readonly formAssociated = true;

  static override styles = [WarElement.styles, workflowStyles];

  static override features = defineFeatures({
    editing: { props: [], load: () => import('./features/editing.js') },
    validation: { props: [], load: () => import('./features/validation.js') },
    properties: {
      props: { selectedIds: [] },
      load: () => import('./features/properties.js'),
    },
    selection: { props: [], load: () => import('./features/selection.js') },
    canvas: { props: [], load: () => import('./features/canvas.js') },
    labels: { props: [], load: () => import('./features/labels.js') },
  });

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(
      watchWidth(
        this,
        (width) => (this.ui.isNarrow = width > 0 && width < NARROW_WIDTH),
      ),
    );
  }

  /** Loads what the current state shows; a failure offers a retry. */
  async #load(): Promise<void> {
    const wanted = ['validation', 'selection'];
    if (!this.isLocked) wanted.push('editing');
    if (this.activeView === 'canvas') wanted.push('canvas');
    if (this.options.labelEditing?.enabled && !this.isLocked)
      wanted.push('labels');
    const missing = wanted.filter((name) => !this.feature(name));
    if (!missing.length) return;
    const loaded = await Promise.all(
      missing.map((name) => loadFeature(this, name)),
    );
    this.hasFailed = loaded.some((module) => !module);
  }

  override willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate(changed);
    syncSelection(this, changed);
    setInternalsFormValue(
      this.internals,
      this.disabled || this.formDisabled ? null : JSON.stringify(this.flow),
    );
  }

  /** Nothing is painted between the steps of a transaction. */
  override shouldUpdate(): boolean {
    return !this.ui.inTransaction;
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    void this.#load();
  }

  /** @internal The form is reset to the value attribute. */
  formResetCallback(): void {
    this.value = readWorkflow(this.getAttribute('value'));
  }

  /** @internal */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  /**
   * The view in use. A canvas still loading leaves its space empty, so nothing
   * changes under the pointer; the outline stands in only when the load failed.
   */
  #renderMain(t: Translate) {
    if (this.activeView !== 'canvas') return renderOutline(this, t);
    if (this.feature('canvas')) return renderFeature(this, 'canvas', [t]);
    return this.hasFailed
      ? renderOutline(this, t)
      : html`<p class="hint" role="status">${t('workflowLoading')}</p>`;
  }

  /** The message shown when a part could not be downloaded. */
  #renderFailure(t: Translate) {
    return html`<div class="failure" role="alert">
      ${t('workflowLoadError')}
      <button type="button" @click=${() => void this.#load()}>
        ${t('workflowRetry')}
      </button>
    </div>`;
  }

  override render() {
    const t = this.getText;
    // The palette's column is kept from the first paint, before its code arrives.
    const editing = !this.isLocked;
    return html`<div
      class=${`frame${this.ui.isNarrow ? ' narrow' : ''}${editing ? ' editable' : ''}`}
      role="group"
      aria-label=${this.label || t('workflowLabel')}
    >
      ${this.hasFailed ? this.#renderFailure(t) : nothing}
      ${
        this.feature('editing')
          ? renderFeature(this, 'editing', [t])
          : renderPendingTools(this, t)
      }
      <div class="main" part="main">${this.#renderMain(t)}</div>
      ${this.feature('properties') && this.selectedIds.length ? renderFeature(this, 'properties', [t]) : nothing}
      ${this.feature('selection') ? renderFeature(this, 'selection', []) : nothing}
      ${this.feature('validation') ? renderFeature(this, 'validation', [t]) : nothing}
    </div>`;
  }
}

defineWarElement('workflow-designer', WarWorkflowDesigner);

declare global {
  interface HTMLElementTagNameMap {
    'war-workflow-designer': WarWorkflowDesigner;
  }
}
