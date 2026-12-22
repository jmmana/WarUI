import { html, nothing } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer';
import type {
  WorkflowPlace,
  WorkflowTypes,
} from '@warlockcode/warui-core/workflow-designer/model';
import { readWorkflow } from '@warlockcode/warui-core/workflow-designer/model';
import { getWorkflowTypes } from '@warlockcode/warui-core/workflow-designer/step-types';
import type {
  WorkflowChangeReason,
  WorkflowProblem,
  WorkflowRunStatus,
  WorkflowStep,
  WorkflowStepType,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';
import {
  defineFeatures,
  getFeatureController,
  loadFeature,
  renderFeature,
} from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createWidthWatcher } from '../../base/size-watch.js';
import { WarElement } from '../../base/war-element.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { renderOutline } from './outline-view.js';
import type { Translate } from './texts.js';
import type { EditingController } from './features/editing.js';
import type { ValidationController } from './features/validation.js';
import { workflowStyles } from './workflow-styles.js';

registerMessages('workflowDesigner', 'en', en);

/** Below this width the outline replaces the canvas and the panels stack. */
const NARROW_WIDTH = 640;
const watchWidth = createWidthWatcher();

const flowAttribute = {
  fromAttribute: (text: string | null) => readWorkflow(text),
  toAttribute: JSON.stringify,
};

/**
 * A designer of automation and approval flows: a palette of step types, a
 * canvas with automatic layout, a properties panel, validation and a run view.
 * It never runs the flow. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-workflow-designer
 *
 * @slot editor-{type} - Replaces the generated property fields of the selected step of that type.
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
export class WarWorkflowDesigner extends WarElement {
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

  static override properties = {
    value: { converter: flowAttribute },
    stepTypes: { attribute: false },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    name: { reflect: true },
    label: {},
    view: { reflect: true },
    orientation: { reflect: true },
    runStatus: { attribute: false },
    selectedIds: { attribute: false },
    selectedConnection: { attribute: false },
    problems: { state: true },
    connectingFrom: { state: true },
    isNarrow: { state: true },
    hasFailed: { state: true },
    formDisabled: { state: true },
  };

  /** The flow. Set a new object to change it; it is never changed in place. */
  declare value: WorkflowValue;
  /** Step types of the application, added to the built-in ones. */
  declare stepTypes: readonly WorkflowStepType[];
  declare readOnly: boolean;
  declare disabled: boolean;
  /** Makes a form with a flow that has errors invalid. */
  declare required: boolean;
  declare name: string;
  declare label: string;
  /** `auto` shows the outline in a narrow space and the canvas otherwise. */
  declare view: 'auto' | 'canvas' | 'outline';
  declare orientation: 'vertical' | 'horizontal';
  /** Status of each step of a run, by step id. Setting it makes the designer read-only. */
  declare runStatus: Readonly<Record<string, WorkflowRunStatus>> | undefined;
  declare selectedIds: string[];
  declare selectedConnection: string | null;
  declare problems: readonly WorkflowProblem[];
  declare connectingFrom: string | null;
  /** @internal */
  declare isNarrow: boolean;
  declare protected hasFailed: boolean;
  declare protected formDisabled: boolean;

  /** @internal */
  readonly internals = this.attachInternals?.();
  #flow: { from: unknown; value: WorkflowValue } | undefined;
  #types: { from: unknown; value: WorkflowTypes } | undefined;

  constructor() {
    super();
    this.value = { steps: [], connections: [] };
    this.stepTypes = [];
    this.readOnly = this.disabled = this.required = this.formDisabled = false;
    this.name = this.label = '';
    this.view = 'auto';
    this.orientation = 'vertical';
    this.selectedIds = [];
    this.selectedConnection = this.connectingFrom = null;
    this.problems = [];
    this.isNarrow = this.hasFailed = false;
  }

  /** @internal The value as a checked workflow. */
  get flow(): WorkflowValue {
    if (this.#flow?.from !== this.value)
      this.#flow = { from: this.value, value: readWorkflow(this.value) };
    return this.#flow.value;
  }

  /** @internal The built-in and application step types by id. */
  get types(): WorkflowTypes {
    if (this.#types?.from !== this.stepTypes)
      this.#types = {
        from: this.stepTypes,
        value: getWorkflowTypes(this.stepTypes ?? []),
      };
    return this.#types.value;
  }

  /** @internal True when the user may not change the flow. */
  get isLocked(): boolean {
    return (
      this.readOnly ||
      this.disabled ||
      this.formDisabled ||
      Boolean(this.runStatus)
    );
  }

  /** @internal The view in use. */
  get activeView(): 'canvas' | 'outline' {
    if (this.view !== 'auto') return this.view;
    return this.isNarrow ? 'outline' : 'canvas';
  }

  /** @internal Looks a text up in the language of the page. */
  get getText(): Translate {
    const locale = resolveLocale(closestAttribute(this, 'lang'));
    return (key, values) => lookupMessage(key, locale, values);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(
      watchWidth(
        this,
        (width) => (this.isNarrow = width > 0 && width < NARROW_WIDTH),
      ),
    );
  }

  /** Adds a step of a type and returns its id. */
  async addStep(
    type: string,
    place?: WorkflowPlace,
  ): Promise<string | undefined> {
    return (await this.#editing())?.add(type, place);
  }

  /** Removes steps; neighbours with one way in and out stay joined. */
  async removeSteps(ids: readonly string[]): Promise<void> {
    (await this.#editing())?.remove(ids);
  }

  /** Changes the label, properties or branches of a step. */
  async updateStep(
    id: string,
    patch: Partial<Omit<WorkflowStep, 'id' | 'type'>>,
  ): Promise<void> {
    (await this.#editing())?.update(id, patch);
  }

  /** Connects two steps; false when the rules of their types forbid it. */
  async connect(from: string, to: string, output?: string): Promise<boolean> {
    return (await this.#editing())?.connect(from, to, output) ?? false;
  }

  /** Removes one connection. */
  async disconnect(connectionId: string): Promise<void> {
    (await this.#editing())?.disconnect(connectionId);
  }

  /** Takes back the last change. */
  async undo(): Promise<void> {
    (await this.#editing())?.undo();
  }

  /** Makes the last undone change again. */
  async redo(): Promise<void> {
    (await this.#editing())?.redo();
  }

  /** Copies the selected steps. */
  async copy(): Promise<void> {
    (await this.#editing())?.copy();
  }

  /** Adds the copied steps under new ids. */
  async paste(): Promise<void> {
    (await this.#editing())?.paste();
  }

  /** The problems of the flow now. */
  async validate(): Promise<readonly WorkflowProblem[]> {
    await loadFeature(this, 'validation');
    return (
      getFeatureController<ValidationController>(this, 'validation')?.run() ??
      []
    );
  }

  /** Selects a step and moves the focus to it. */
  async focusStep(id: string): Promise<void> {
    this.select([id]);
    await this.updateComplete;
    const canvas = this.renderRoot.querySelector('war-diagram') as
      (HTMLElement & { ensureVisible(id: string): void }) | null;
    if (canvas) canvas.ensureVisible(id);
    const root = canvas?.shadowRoot ?? this.renderRoot;
    const selector = canvas ? '.diagram-node' : '.outline-step';
    const found = [...root.querySelectorAll<HTMLElement>(selector)].find(
      (node) => (node.dataset.nodeId ?? node.dataset.step) === id,
    );
    found?.focus();
  }

  /** @internal Selects steps or one connection, and says so. */
  select(stepIds: string[], connectionId: string | null = null): void {
    if (
      connectionId === this.selectedConnection &&
      stepIds.join('\n') === this.selectedIds.join('\n')
    )
      return;
    this.selectedIds = stepIds;
    this.selectedConnection = connectionId;
    this.emit('select', { stepIds, connectionId });
  }

  /** @internal A step was activated: it is selected, or ends a connection being drawn. */
  pick(id: string): void {
    const from = this.connectingFrom;
    if (from === null || from === id) return this.select([id]);
    void this.connect(from, id).then((done) => done && this.select([id]));
    this.connectingFrom = null;
  }

  /** @internal Asks the application, then applies a new flow. */
  apply(value: WorkflowValue, reason: WorkflowChangeReason): boolean {
    const detail = { value, previous: this.flow, reason };
    if (!this.emit('change', detail, { cancelable: true })) return false;
    this.value = value;
    this.emit('value-change', { value });
    return true;
  }

  /** @internal The editing feature, loaded. */
  async #editing(): Promise<EditingController | undefined> {
    await loadFeature(this, 'editing');
    return getFeatureController<EditingController>(this, 'editing');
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
      class=${`frame${this.isNarrow ? ' narrow' : ''}${editing ? ' editable' : ''}`}
      role="group"
      aria-label=${this.label || t('workflowLabel')}
    >
      ${this.hasFailed ? this.#renderFailure(t) : nothing}
      ${this.feature('editing') ? renderFeature(this, 'editing', [t]) : nothing}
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
