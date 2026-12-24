/** State and commands of `war-workflow-designer`; the element itself draws them. */
import type { WorkflowPlace } from '@warlockcode/warui-core/workflow-designer/model';
import type { WorkflowTypes } from '@warlockcode/warui-core/workflow-designer/read';
import { readWorkflow } from '@warlockcode/warui-core/workflow-designer/read';
import { getWorkflowTypes } from '@warlockcode/warui-core/workflow-designer/step-types';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type {
  WorkflowChangeReason,
  WorkflowOptions,
  WorkflowProblem,
  WorkflowRunStatus,
  WorkflowStep,
  WorkflowStepType,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';
import { getFeatureController, loadFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import { WarElement } from '../../base/war-element.js';
import type { Translate } from './texts.js';
import { DesignerUi } from './ui-state.js';
import type { EditingController } from './features/editing.js';
import type { SelectionController } from './features/selection.js';
import { handleSelectionRequest } from './selection-state.js';
import type { ValidationController } from './features/validation.js';
import { focusDrawnStep, type Canvas } from './canvas-focus.js';

const flowAttribute = {
  fromAttribute: (text: string | null) => readWorkflow(text),
  toAttribute: JSON.stringify,
};

export class WorkflowDesignerBase extends WarElement {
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
    options: { attribute: false },
    selectedIds: { attribute: false },
    selection: { attribute: false },
    defaultSelection: { attribute: false },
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
  /** Set it to control the selection: clicks then only report what they ask for. */
  declare selection: readonly string[] | undefined;
  /** The steps and connections selected at first. */
  declare defaultSelection: readonly string[] | undefined;
  /** Keyboard keys, deletion policy and label editing. */
  declare options: WorkflowOptions;
  declare protected hasFailed: boolean;
  declare protected formDisabled: boolean;

  /** @internal */
  readonly internals = this.attachInternals?.();
  /** @internal */
  readonly ui = new DesignerUi(() => this.requestUpdate());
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
    this.options = {};
    this.hasFailed = false;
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
    return this.ui.isNarrow ? 'outline' : 'canvas';
  }

  /** @internal Looks a text up in the language of the page. */
  get getText(): Translate {
    const locale = resolveLocale(closestAttribute(this, 'lang'));
    return (key, values) => lookupMessage(key, locale, values);
  }

  /** Adds a step of a type and returns its id. */
  async addStep(
    type: string,
    place?: WorkflowPlace,
  ): Promise<string | undefined> {
    return (await this.getEditing())?.add(type, place);
  }

  /** Removes steps; neighbours with one way in and out stay joined. */
  async removeSteps(ids: readonly string[]): Promise<void> {
    await (await this.getEditing())?.remove(ids);
  }

  /** Changes the label, properties or branches of a step. */
  async updateStep(
    id: string,
    patch: Partial<Omit<WorkflowStep, 'id' | 'type'>>,
  ): Promise<void> {
    (await this.getEditing())?.update(id, patch);
  }

  /** Changes one property of a step. */
  async setProperty(id: string, key: string, value: unknown): Promise<void> {
    (await this.getEditing())?.setProperty(id, key, value);
  }

  /** Connects two steps; false when the rules of their types forbid it. */
  async connect(from: string, to: string, output?: string): Promise<boolean> {
    return (await this.getEditing())?.connect(from, to, output) ?? false;
  }

  /** Removes one connection. */
  async disconnect(connectionId: string): Promise<void> {
    (await this.getEditing())?.disconnect(connectionId);
  }

  /** Takes back the last change. */
  async undo(): Promise<void> {
    (await this.getEditing())?.undo();
  }

  /** Makes the last undone change again. */
  async redo(): Promise<void> {
    (await this.getEditing())?.redo();
  }

  /** Copies the selected steps. */
  async copy(): Promise<void> {
    (await this.getEditing())?.copy();
  }

  /** Adds the copied steps under new ids. */
  async paste(): Promise<void> {
    (await this.getEditing())?.paste();
  }

  /** The problems of the flow now. */
  async validate(): Promise<readonly WorkflowProblem[]> {
    await loadFeature(this, 'validation');
    return (
      getFeatureController<ValidationController>(this, 'validation')?.run() ??
      []
    );
  }

  /** @internal Brings a step into view on the canvas. */
  async reveal(id: string): Promise<void> {
    await this.updateComplete;
    const canvas = this.renderRoot.querySelector<Canvas>('war-diagram');
    await canvas?.updateComplete;
    canvas?.ensureVisible(id);
  }

  /** The step that has the keyboard focus; set it to move the focus. */
  get focusedId(): string | null {
    const selector = getFeatureController<SelectionController>(
      this,
      'selection',
    );
    return selector?.keyboard.focusedId ?? null;
  }

  set focusedId(id: string | null) {
    if (id !== null) void this.focusElement(id);
  }

  /** Focuses a step by its id, or the diagram. */
  override focus(target?: string | FocusOptions): void {
    if (typeof target === 'string') return void this.focusElement(target);
    const canvas = this.renderRoot.querySelector<Canvas>('war-diagram');
    if (canvas) canvas.focus(target);
    else super.focus(target);
  }

  /** Selects a step and moves the focus to it. */
  async focusStep(id: string): Promise<void> {
    this.choose([id]);
    await this.focusElement(id);
  }

  /** @internal Brings a step into view and focuses it. */
  async focusElement(id: string): Promise<void> {
    if (this.activeView === 'canvas') await loadFeature(this, 'canvas');
    await this.updateComplete;
    await focusDrawnStep(this.renderRoot, id);
  }

  /** @internal The selection is asked to be these steps and connections. */
  choose(ids: readonly string[], source: 'user' | 'api' = 'user'): void {
    handleSelectionRequest(this, ids, source);
  }

  /** @internal A step was activated: it is selected, or ends a connection being drawn. */
  pick(id: string): void {
    const from = this.ui.connectingFrom;
    if (from === null || from === id) return this.choose([id]);
    void this.connect(from, id).then((done) => done && this.choose([id]));
    this.ui.connectingFrom = null;
  }

  /** @internal A step was clicked, maybe with a key that adds to the selection. */
  activate(id: string, event: MouseEvent): void {
    // A way out starts a connection; it does not select its step.
    if ((event.composedPath()[0] as Element).closest?.('.handle')) return;
    const isModified = event.shiftKey || event.ctrlKey || event.metaKey;
    if (!isModified || this.ui.connectingFrom !== null) return this.pick(id);
    void this.getSelector().then((s) => s?.handleModified([id], event));
  }

  /** @internal The selection feature, loaded. */
  async getSelector(): Promise<SelectionController | undefined> {
    await loadFeature(this, 'selection');
    return getFeatureController<SelectionController>(this, 'selection');
  }

  /** @internal Asks the application, then applies a new flow. */
  apply(value: WorkflowValue, reason: WorkflowChangeReason): boolean {
    const detail = { value, previous: this.flow, reason };
    if (!this.emit('change', detail, { cancelable: true })) return false;
    this.value = value;
    this.emit('value-change', { value });
    return true;
  }

  /** @internal Fires an event for the code that runs outside the element. */
  notify(
    name: string,
    detail: unknown,
    options?: { cancelable?: boolean },
  ): boolean {
    return this.emit(name, detail, options);
  }

  /** @internal True once the code of a feature is here. */
  hasFeature(name: string): boolean {
    return Boolean(this.feature(name));
  }

  /** @internal The editing feature, loaded. */
  protected async getEditing(): Promise<EditingController | undefined> {
    await loadFeature(this, 'editing');
    return getFeatureController<EditingController>(this, 'editing');
  }
}
