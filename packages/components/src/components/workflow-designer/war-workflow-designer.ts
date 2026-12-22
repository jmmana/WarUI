import { html, nothing } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer';
import { readWorkflow } from '@warlockcode/warui-core/workflow-designer/model';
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
import { WorkflowDesignerBase } from './designer-base.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { renderOutline, renderViews } from './outline-view.js';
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
 * @cssprop --war-workflow-designer-height - Height of the designer. 36rem by default.
 * @cssprop --war-workflow-designer-running - Colour of a running step.
 * @cssprop --war-workflow-designer-done - Colour of a finished step.
 * @cssprop --war-workflow-designer-failed - Colour of a failed step.
 * @fires {CustomEvent<{value: WorkflowValue, previous: WorkflowValue, reason: WorkflowChangeReason}>} war-change - Cancelable; the user or a method is about to change the flow.
 * @fires {CustomEvent<{value: WorkflowValue}>} war-value-change - The flow changed.
 * @fires {CustomEvent<{stepIds: string[], connectionId: string | null}>} war-select - The selection changed.
 * @fires {CustomEvent<{problems: WorkflowProblem[]}>} war-problems - The list of problems changed.
 */
export class WarWorkflowDesigner extends WorkflowDesignerBase {
  static readonly formAssociated = true;

  static override styles = [WarElement.styles, workflowStyles];

  static override features = defineFeatures({
    editing: { props: [], load: () => import('./features/editing.js') },
    validation: { props: [], load: () => import('./features/validation.js') },
    properties: {
      props: { selectedIds: [] },
      load: () => import('./features/properties.js'),
    },
    canvas: { props: [], load: () => import('./features/canvas.js') },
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
    const wanted = ['validation'];
    if (!this.isLocked) wanted.push('editing');
    if (this.activeView === 'canvas') wanted.push('canvas');
    const missing = wanted.filter((name) => !this.feature(name));
    if (!missing.length) return;
    const loaded = await Promise.all(
      missing.map((name) => loadFeature(this, name)),
    );
    this.hasFailed = loaded.some((module) => !module);
  }

  override willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate(changed);
    setInternalsFormValue(
      this.internals,
      this.disabled || this.formDisabled ? null : JSON.stringify(this.flow),
    );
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

  /** The canvas when it is in use and loaded; the outline until then. */
  #renderMain(t: Translate) {
    const canvas = this.activeView === 'canvas';
    if (canvas && this.feature('canvas'))
      return renderFeature(this, 'canvas', [t]);
    return html`${canvas && !this.hasFailed ? html`<p class="hint" role="status">${t('workflowLoading')}</p>` : nothing}
    ${renderOutline(this, t)}`;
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
    const editing = !this.isLocked && this.feature('editing');
    return html`<div
      class=${`frame${this.ui.isNarrow ? ' narrow' : ''}${editing ? ' editable' : ''}`}
      role="group"
      aria-label=${this.label || t('workflowLabel')}
    >
      ${this.hasFailed ? this.#renderFailure(t) : nothing}
      ${
        this.feature('editing')
          ? renderFeature(this, 'editing', [t])
          : html`<div
              class="toolbar"
              part="toolbar"
              role="group"
              aria-label=${t('workflowToolbar')}
            >
              <span class="spacer"></span>${renderViews(this, t)}<slot
                name="toolbar"
              ></slot>
            </div>`
      }
      <div class="main" part="main">${this.#renderMain(t)}</div>
      ${this.feature('properties') && this.selectedIds.length ? renderFeature(this, 'properties', [t]) : nothing}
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
