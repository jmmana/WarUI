import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  collapseSteps,
  marker,
  toResult,
  serverUrlRouter,
  urlRouter,
  type WarStepperContext,
  type WarStepperGuard,
  type WarStepperIssue,
  type WarStepperResult,
  type WarStepperRouter,
  type WarStepperSnapshot,
  type WarStepperStatus,
  type WarStepperStep,
  type WarStepperStorage,
  type WarStepperTemplate,
  type WarStepperValidator,
} from './stepper-model.js';
import { stepperStyles } from './stepper-styles.js';
import { en as stepperMessages } from '@warlockcode/warui-core/i18n/messages/stepper';
import { registerMessages } from '../../base/messages.js';

registerMessages('stepper', 'en', stepperMessages);

/** True only outside a browser-like global scope; Lit's isServer is also true under the node build used by DOM tests. */
const stepperServerSide = (): boolean => typeof window === 'undefined';

export type WarStepperCause =
  'api' | 'next' | 'back' | 'header' | 'keyboard' | 'swipe' | 'url';
export type WarStepperVariant =
  | 'default'
  | 'compact'
  | 'dot'
  | 'segmented'
  | 'progress'
  | 'mobile-dots'
  | 'mobile-text'
  | 'mobile-progress';

export interface WarStepperStatusDef {
  icon?: string;
  label?: string;
  color?: string;
}

export interface WarStepperProblem {
  type: 'duplicate-id' | 'missing-label' | 'missing-name' | 'empty';
  message: string;
}

export interface WarStepperState {
  active: number;
  id: string;
  count: number;
  statuses: WarStepperStatus[];
  completed: string[];
  skipped: string[];
  visited: string[];
  pending: boolean;
  finished: boolean;
}

interface Item extends WarStepperStep {
  id: string;
  element: HTMLElement | null;
}

const FIELDS = 'input,select,textarea';

/**
 * @tag war-stepper
 *
 * Steps of a process, with headers, panels, guards and validation. Steps
 * come from `steps` or from child elements with `data-label`,
 * `data-sublabel`, `data-description`, `data-optional` and `data-disabled`.
 *
 * @fires war-before-step-change - Cancelable.
 * @fires war-step-change - Another step is active.
 * @fires war-validate - A step was validated.
 * @fires war-complete - The last step was finished.
 * @fires war-skip - An optional step was skipped.
 * @fires war-status-change - The status of a step changed.
 * @fires war-save - The state was stored.
 * @fires war-transition-start - A panel transition began.
 * @fires war-transition-end - A panel transition finished.
 * @csspart base
 * @csspart list
 * @csspart item
 * @csspart header
 * @csspart indicator
 * @csspart label
 * @csspart connector
 * @csspart panel
 * @csspart actions
 * @csspart errors
 * @slot - The steps, when written as markup.
 * @slot actions - Replaces the action bar.
 * @slot completed - Shown after finishing.
 * @slot summary - Extra content below the headers.
 * @slot empty - Content of the empty state.
 */
export class WarStepper extends WarKitElement {
  static readonly suffix = 'stepper';

  static override styles = [WarKitElement.styles as never, stepperStyles];

  static override properties = {
    ...WarKitElement.properties,
    initialIndex: { type: Number, attribute: 'initial-index' },
    initialActiveStep: { type: Number, attribute: 'initial-active-step' },
    idPrefix: { attribute: 'id-prefix' },
    animateOnMount: { type: Boolean, attribute: 'animate-on-mount' },
    lazy: { type: Boolean },
    hydration: {},
    hydrateOn: { attribute: 'hydrate-on' },
    onHydrated: { attribute: false },
    persistence: { attribute: false },
    noJsFallback: { type: Boolean, attribute: 'no-js-fallback' },
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    templateErrorBoundary: {
      type: Boolean,
      attribute: 'template-error-boundary',
    },
    steps: { type: Array },
    activeStep: { type: Number, attribute: 'active-step', reflect: true },
    defaultStep: { attribute: 'default-step' },
    controlled: { type: Boolean },
    linear: { type: Boolean },
    orientation: { reflect: true },
    inlineContent: { type: Boolean, attribute: 'inline-content' },
    labelPlacement: { attribute: 'label-placement' },
    variant: {},
    connector: {},
    numbering: {},
    markerFormat: { attribute: false },
    statusIcons: { type: Object },
    statuses: { type: Object },
    actions: { type: Boolean },
    actionLabels: { type: Object },
    validators: { type: Object },
    validationMode: { attribute: 'validation-mode' },
    validateOn: { attribute: 'validate-on' },
    nativeValidation: { type: Boolean, attribute: 'native-validation' },
    beforeFinish: { attribute: false },
    guardPolicy: { attribute: 'guard-policy' },
    transition: {},
    panelMode: { attribute: 'panel-mode' },
    focusTarget: { attribute: 'focus-target' },
    swipe: { type: Boolean },
    headerClickable: { type: Boolean, attribute: 'header-clickable' },
    activation: {},
    pattern: {},
    maxVisible: { type: Number, attribute: 'max-visible' },
    mobileBelow: { type: Number, attribute: 'mobile-below' },
    verticalBelow: { type: Number, attribute: 'vertical-below' },
    virtualize: { type: Boolean },
    indicatorTemplate: { attribute: false },
    labelTemplate: { attribute: false },
    headerTemplate: { attribute: false },
    connectorTemplate: { attribute: false },
    stateTemplates: { attribute: false },
    panelTemplate: { attribute: false },
    actionsTemplate: { attribute: false },
    stateClasses: { type: Object },
    summary: { type: Boolean },
    urlSync: { attribute: 'url-sync' },
    serverUrl: { attribute: 'server-url' },
    urlParam: { attribute: 'url-param' },
    historyMode: { attribute: 'history-mode' },
    router: { attribute: false },
    titleSync: { type: Boolean, attribute: 'title-sync' },
    storage: { attribute: false },
    redact: { type: Array },
    ttl: { type: Number },
    version: { type: Number },
    migrate: { attribute: false },
    resume: {},
    syncTabs: { type: Boolean, attribute: 'sync-tabs' },
    warnUnsaved: { type: Boolean, attribute: 'warn-unsaved' },
    unstyled: { type: Boolean, reflect: true },
    debug: { type: Boolean },
    warningLevel: { attribute: 'warning-level' },
    suppress: { attribute: false },
  };

  /** Initial server/client panel index; URL values take precedence. */
  declare initialIndex: number;
  /** Adapter spelling of initialIndex; null uses initialIndex. */
  declare initialActiveStep: number | null;
  /** Stable per-instance prefix shared by server and client. */
  declare idPrefix: string;
  /** Opt into a panel animation on the first paint. */
  declare animateOnMount: boolean;
  /** Render inactive panels as empty shells until visited. */
  declare lazy: boolean;
  /** Eager behaviour is the fallback; progressive defers inactive content. */
  declare hydration: 'eager' | 'progressive';
  /** Trigger used to attach inactive panel behaviour. */
  declare hydrateOn: 'idle' | 'interaction' | 'visible';
  /** Called once per region and once with region="stepper". */
  declare onHydrated: ((detail: { region: string }) => void) | null;
  /** Storage reconciliation always runs after the first client update. */
  declare persistence: {
    restoreTiming?: 'afterHydration';
    restorePlaceholder?: 'none' | 'skeleton' | 'prompt';
  } | null;
  /** Add anchor links and readable sections for a static export. */
  declare noJsFallback: boolean;
  /** Emit template diagnostics only in Lit development builds. */
  declare devWarnings: boolean;
  /** Isolate a failing template and render the built-in slot fallback. */
  declare templateErrorBoundary: boolean;
  /** True once client behaviour has attached. Never true during SSR. */
  get hydrated(): boolean {
    return this.ready;
  }
  private readonly hydratedRegions = new Set<string>();
  private hydrationDone = false;
  private interactionVersion = 0;
  private restoring = false;
  private readonly failedTemplates = new Set<WarStepperTemplate>();
  declare steps: WarStepperStep[];
  declare activeStep: number;
  declare defaultStep: string;
  declare controlled: boolean;
  declare linear: boolean;
  declare orientation: 'horizontal' | 'vertical';
  declare inlineContent: boolean;
  declare labelPlacement: 'end' | 'bottom' | 'top';
  declare variant: WarStepperVariant;
  declare connector: 'solid' | 'dashed' | 'none';
  declare numbering: 'decimal' | 'alpha' | 'roman' | 'cjk' | 'none';
  declare markerFormat: ((value: number) => string) | null;
  declare statusIcons: Record<string, string> | null;
  declare statuses: Record<string, WarStepperStatusDef> | null;
  declare actions: boolean;
  declare actionLabels: Record<string, string> | null;
  declare validators: Record<string, WarStepperValidator> | null;
  declare validationMode: 'block' | 'warn' | 'none';
  declare validateOn: 'leave' | 'change' | 'submit';
  declare nativeValidation: boolean;
  declare beforeFinish: WarStepperGuard | null;
  declare guardPolicy: 'each' | 'current';
  declare transition: 'none' | 'fade' | 'slide' | 'collapse';
  declare panelMode: 'keep' | 'lazy' | 'unmount';
  declare focusTarget: 'none' | 'panel' | 'field' | 'header';
  declare swipe: boolean;
  declare headerClickable: boolean;
  declare activation: 'manual' | 'auto';
  declare pattern: 'list' | 'tabs';
  declare maxVisible: number;
  declare mobileBelow: number;
  declare verticalBelow: number;
  declare virtualize: boolean;
  declare indicatorTemplate: WarStepperTemplate | null;
  declare labelTemplate: WarStepperTemplate | null;
  declare headerTemplate: WarStepperTemplate | null;
  declare connectorTemplate: WarStepperTemplate | null;
  declare stateTemplates: Record<string, WarStepperTemplate> | null;
  declare panelTemplate: WarStepperTemplate | null;
  declare actionsTemplate: WarStepperTemplate | null;
  declare stateClasses: Record<string, string> | null;
  declare summary: boolean;
  declare urlSync: '' | 'none' | 'query' | 'hash' | 'path';
  /** The request URL during server rendering: the first render already shows the step it names. */
  declare serverUrl: string;
  private serverApplied = false;
  declare urlParam: string;
  declare historyMode: 'push' | 'replace';
  declare router: WarStepperRouter | null;
  declare titleSync: boolean;
  declare storage: 'local' | 'session' | WarStepperStorage;
  declare redact: string[];
  declare ttl: number;
  declare version: number;
  declare migrate:
    ((old: WarStepperSnapshot) => WarStepperSnapshot | null) | null;
  declare resume: 'auto' | 'ask';
  declare syncTabs: boolean;
  declare warnUnsaved: boolean;
  declare unstyled: boolean;
  declare debug: boolean;
  /** What `debug` does with each problem: `warn` (default), `error`, `throw` or `silent`. */
  declare warningLevel: 'silent' | 'warn' | 'error' | 'throw';
  /** Problem types that are never reported. */
  declare suppress: string[] | undefined;

  private items: Item[] = [];
  private readonly completedIds = new Set<string>();
  private readonly skippedIds = new Set<string>();
  private readonly visitedIds = new Set<string>();
  private readonly dirtyIds = new Set<string>();
  private readonly results = new Map<string, WarStepperResult>();
  private readonly patches = new Map<string, Partial<WarStepperStep>>();
  private readonly acknowledged = new Set<string>();
  private readonly panels = new Map<string, Node>();
  private data: Record<string, unknown> = {};
  private trail: string[] = [];
  private token = 0;
  private busy = false;
  private done = false;
  private moving: 'forward' | 'back' = 'forward';
  private ready = false;
  private offered: WarStepperSnapshot | null = null;
  private swipeFrom: { x: number; id: number } | null = null;
  private applied = '';
  private warned = false;
  private lastStatuses = '';
  private routed: (() => void) | undefined;
  private scrolled = 0;

  constructor() {
    super();
    this.initialIndex = 0;
    this.initialActiveStep = null;
    this.idPrefix = 'war-stepper';
    this.animateOnMount = false;
    this.lazy = false;
    this.hydration = 'eager';
    this.hydrateOn = 'idle';
    this.onHydrated = null;
    this.persistence = null;
    this.noJsFallback = false;
    this.devWarnings = false;
    this.templateErrorBoundary = true;
    this.steps = [];
    this.activeStep = 0;
    this.defaultStep = '';
    this.controlled = false;
    this.linear = false;
    this.orientation = 'horizontal';
    this.inlineContent = false;
    this.labelPlacement = 'end';
    this.variant = 'default';
    this.connector = 'solid';
    this.numbering = 'decimal';
    this.markerFormat = null;
    this.statusIcons = null;
    this.statuses = null;
    this.actions = false;
    this.actionLabels = null;
    this.validators = null;
    this.validationMode = 'block';
    this.validateOn = 'leave';
    this.nativeValidation = false;
    this.beforeFinish = null;
    this.guardPolicy = 'current';
    this.transition = 'none';
    this.panelMode = 'keep';
    this.focusTarget = 'none';
    this.swipe = false;
    this.headerClickable = true;
    this.activation = 'manual';
    this.pattern = 'list';
    this.maxVisible = 0;
    this.mobileBelow = 0;
    this.verticalBelow = 0;
    this.virtualize = false;
    this.indicatorTemplate = null;
    this.labelTemplate = null;
    this.headerTemplate = null;
    this.connectorTemplate = null;
    this.stateTemplates = null;
    this.panelTemplate = null;
    this.actionsTemplate = null;
    this.stateClasses = null;
    this.summary = false;
    this.urlSync = '';
    this.urlParam = 'step';
    this.historyMode = 'push';
    this.router = null;
    this.serverUrl = '';
    this.titleSync = false;
    this.storage = 'local';
    this.redact = [];
    this.ttl = 0;
    this.version = 1;
    this.migrate = null;
    this.resume = 'auto';
    this.syncTabs = false;
    this.warnUnsaved = false;
    this.unstyled = false;
    this.debug = false;
    this.warningLevel = 'warn';
  }

  /** The own locale, else the global default, else the inherited one. */
  override get language(): string {
    return this.locale || WarUIConfig.get().locale || super.language;
  }

  // ------------------------------------------------------------ model

  private collect(): void {
    let source: Item[];
    if (this.steps.length) {
      const steps = this.adapt(this.steps, this.steps);
      source = steps.map((step, i) => ({
        ...step,
        id: step.id ?? `step-${i + 1}`,
        element: null,
      }));
    } else {
      source = Array.from(this.children)
        .filter(
          (child): child is HTMLElement =>
            child instanceof HTMLElement &&
            (!child.slot || child.slot.startsWith('panel-')),
        )
        .map((element, i) => {
          const d = element.dataset;
          const id = d.id ?? (element.id || `step-${i + 1}`);
          const slot = `panel-${id}`;
          if (element.slot !== slot) element.slot = slot;
          return {
            id,
            element,
            label: d.label,
            sublabel: d.sublabel,
            description: d.description,
            icon: d.icon,
            optional: d.optional !== undefined,
            disabled: d.disabled !== undefined,
            hidden: Boolean(element.hidden),
          };
        });
    }
    this.items = source
      .map((step) => ({ ...step, ...this.patches.get(step.id) }))
      .filter((step) => !step.hidden && (!step.when || step.when(this.data)));
  }

  private get current(): Item | undefined {
    return this.items[this.activeStep];
  }

  private indexOf(target: number | string): number {
    if (typeof target === 'number') return target;
    return this.items.findIndex(
      (item) => item.id === target || item.slug === target,
    );
  }

  /** The status shown for a step. */
  statusOf(target: number | string): WarStepperStatus {
    const index = this.indexOf(target);
    const item = this.items[index];
    if (!item) return 'pending';
    if (item.loading || (this.busy && index === this.activeStep))
      return 'loading';
    const result = this.results.get(item.id);
    if (item.error || (result && !result.ok)) return 'error';
    if (item.status) return item.status;
    if (item.disabled) return 'disabled';
    if (index === this.activeStep && !this.done) return 'active';
    if (item.warning || result?.warnings.length) return 'warning';
    if (item.completed || this.completedIds.has(item.id)) return 'completed';
    if (this.skippedIds.has(item.id)) return 'skipped';
    return 'pending';
  }

  /** Whether a header can be chosen now. */
  canGoTo(target: number | string): boolean {
    const index = this.indexOf(target);
    const item = this.items[index];
    if (!item || item.disabled) return false;
    if (!this.linear || index <= this.activeStep) return true;
    return this.items
      .slice(0, index)
      .every(
        (step) =>
          step.optional ||
          step.disabled ||
          step.completed ||
          this.completedIds.has(step.id),
      );
  }

  private context(index: number): WarStepperContext {
    const step = this.items[index]!;
    return {
      index,
      step,
      status: this.statusOf(index),
      values: this.data,
      active: index === this.activeStep,
      count: this.items.length,
      next: () => void this.next(),
      back: () => void this.back(),
      goTo: (target) => void this.goTo(target),
    };
  }

  // ------------------------------------------------------- validation

  private panelElement(id: string): HTMLElement | null {
    const item = this.items.find((step) => step.id === id);
    return (
      item?.element ??
      this.renderRoot.querySelector<HTMLElement>(`[data-panel="${id}"]`)
    );
  }

  /** Validates one step and records the result. */
  async validate(
    target: number | string = this.activeStep,
  ): Promise<WarStepperResult> {
    const index = this.indexOf(target);
    const item = this.items[index];
    if (!item) return toResult(true, '');
    const validator = this.validators?.[item.id] ?? item.validate;
    let result = toResult(true, '');
    if (this.nativeValidation) {
      const invalid = Array.from(
        this.panelElement(item.id)?.querySelectorAll<HTMLInputElement>(
          FIELDS,
        ) ?? [],
      ).filter((field) => !field.checkValidity());
      if (invalid.length)
        result = toResult(
          {
            errors: invalid.map((field) => ({
              field: field.name || field.id,
              message: `${field.getAttribute('aria-label') ?? field.name}: ${field.validationMessage}`,
            })),
          },
          '',
        );
    }
    if (result.ok && validator) {
      try {
        const answer = validator(this.context(index));
        if (answer instanceof Promise) {
          this.busy = true;
          this.requestUpdate();
        }
        result = toResult(await answer, this.text('stepperInvalid'));
      } catch (error) {
        this.fail(error);
        result = toResult(false, this.text('stepperInvalid'));
      } finally {
        this.busy = false;
      }
    }
    this.results.set(item.id, result);
    this.send('validate', { step: item.id, ...result });
    if (!result.ok)
      this.speak(
        `${this.name(index)}: ${result.errors.map((e) => e.message).join(' ')}`,
        'minimal',
      );
    this.requestUpdate();
    return result;
  }

  /** Validates every step; returns the ids that failed. */
  async validateAll(): Promise<string[]> {
    const failed: string[] = [];
    for (const [index, item] of this.items.entries())
      if (!(await this.validate(index)).ok) failed.push(item.id);
    return failed;
  }

  /** Shows errors from a server, keyed by step id. */
  setErrors(errors: Record<string, (string | WarStepperIssue)[]>): void {
    for (const [id, list] of Object.entries(errors))
      this.results.set(id, toResult({ errors: list }, ''));
    const first = this.items.findIndex((item) => errors[item.id]?.length);
    if (first >= 0) void this.goTo(first, 'api', true);
    this.requestUpdate();
  }

  clearErrors(target?: string): void {
    if (target) this.results.delete(target);
    else this.results.clear();
    this.requestUpdate();
  }

  /** Every recorded problem, with the step it belongs to. */
  getErrors(): { step: string; field?: string; message: string }[] {
    return this.items.flatMap((item) =>
      (this.results.get(item.id)?.errors ?? []).map((error) => ({
        step: item.id,
        ...error,
      })),
    );
  }

  /** Accepts the warnings of the current step so it can be left. */
  acknowledge(): void {
    if (this.current) this.acknowledged.add(this.current.id);
    this.requestUpdate();
  }

  // ------------------------------------------------------- navigation

  private async guard(
    guard: WarStepperGuard | undefined,
    index: number,
    to: number,
  ): Promise<boolean | string> {
    if (!guard) return true;
    try {
      const answer = guard({
        ...this.context(index),
        to,
        direction: to >= this.activeStep ? 'forward' : 'back',
      });
      if (answer instanceof Promise) {
        this.busy = true;
        this.requestUpdate();
      }
      const value = await answer;
      return value ?? true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }

  /** Moves to a step by index or id, running guards and validation. */
  async goTo(
    target: number | string,
    cause: WarStepperCause = 'api',
    force = false,
    adjacent = false,
  ): Promise<boolean> {
    if (!stepperServerSide()) this.interactionVersion++;
    const to = this.indexOf(target);
    const next = this.items[to];
    if (!next) {
      this.send('error', {
        code: 'unknown-step',
        message: `No step ${String(target)}`,
      });
      return false;
    }
    if (to === this.activeStep && !this.done) return false;
    // The following step is always reachable by finishing this one.
    if (!force && !adjacent && !this.canGoTo(to)) return false;
    const from = this.activeStep;
    const current = this.current;
    const token = ++this.token;
    const forward = to > from;
    const detail = {
      from,
      to,
      previous: current?.id ?? '',
      step: next.id,
      cause,
    };
    if (!this.send('before-step-change', detail, true)) return false;
    if (!force && current) {
      if (
        forward &&
        this.validationMode !== 'none' &&
        this.validateOn !== 'submit'
      ) {
        const result = await this.validate(from);
        if (token !== this.token) return false;
        if (this.validationMode === 'block') {
          if (!result.ok) return this.stay();
          if (result.warnings.length && !this.acknowledged.has(current.id))
            return this.stay();
        }
      }
      const leave = await this.guard(current.beforeLeave, from, to);
      if (token !== this.token) return false;
      if (leave !== true)
        return typeof leave === 'string'
          ? this.goTo(leave, cause, true)
          : this.stay();
      if (forward && this.guardPolicy === 'each')
        for (let i = from + 1; i < to; i++) {
          const result = await this.validate(i);
          if (token !== this.token) return false;
          if (!result.ok) return this.goTo(i, cause, true);
        }
      const enter = await this.guard(next.beforeEnter, to, to);
      if (token !== this.token) return false;
      if (enter !== true)
        return typeof enter === 'string'
          ? this.goTo(enter, cause, true)
          : this.stay();
    }
    this.busy = false;
    if (this.controlled && cause !== 'api') {
      this.send('step-change', { ...detail, requested: true });
      this.requestUpdate();
      return false;
    }
    if (forward && current && !this.skippedIds.has(current.id))
      this.setCompleted(current.id, true);
    if (cause !== 'back' && current) this.trail.push(current.id);
    this.done = false;
    this.moving = forward ? 'forward' : 'back';
    this.applied = next.id;
    this.activeStep = to;
    this.hydrateRegion(next.id);
    this.arrive(next, detail, cause);
    return true;
  }

  private stay(): false {
    this.busy = false;
    this.requestUpdate();
    if (this.focusTarget !== 'none')
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>('.errors')?.focus(),
      );
    return false;
  }

  private arrive(
    next: Item,
    detail: Record<string, unknown>,
    cause: WarStepperCause,
  ): void {
    this.visitedIds.add(next.id);
    this.skippedIds.delete(next.id);
    this.count('navigate');
    this.remember(next.label ?? next.id);
    this.send('step-change', detail);
    this.speak(
      this.text('stepperAnnounce', {
        index: this.format(this.activeStep + 1),
        count: this.format(this.items.length),
        name: this.name(this.activeStep),
      }),
    );
    if (cause !== 'url') this.writeUrl(this.historyMode);
    if (this.titleSync)
      this.ownerDocument.title = `${this.name(this.activeStep)} (${this.activeStep + 1}/${this.items.length})`;
    void this.persist();
    this.requestUpdate();
    if (this.transition !== 'none') {
      this.send('transition-start', { step: next.id });
      this.later(
        'transition',
        () => this.send('transition-end', { step: next.id }),
        this.reducedMotion ? 0 : 250,
      );
    }
    void this.updateComplete.then(() => this.focusAfterChange(next.id));
  }

  private get reducedMotion(): boolean {
    if (stepperServerSide()) return false;
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return Boolean(
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches,
    );
  }

  private focusAfterChange(id: string): void {
    if (this.focusTarget === 'panel')
      this.renderRoot
        .querySelector<HTMLElement>(`[data-panel="${id}"]`)
        ?.focus();
    else if (this.focusTarget === 'header')
      this.renderRoot
        .querySelector<HTMLElement>(`[data-header="${id}"]`)
        ?.focus();
    else if (this.focusTarget === 'field')
      this.panelElement(id)?.querySelector<HTMLElement>(FIELDS)?.focus();
  }

  /** Goes to the next step, or finishes on the last one. */
  async next(cause: WarStepperCause = 'next'): Promise<boolean> {
    let to = this.activeStep + 1;
    while (this.items[to]?.disabled) to++;
    return to < this.items.length
      ? this.goTo(to, cause, false, true)
      : this.finish();
  }

  /** Goes to the step visited before, else the previous one. */
  async back(): Promise<boolean> {
    let to = -1;
    while (this.trail.length && to < 0) {
      const index = this.indexOf(this.trail.pop()!);
      if (index >= 0 && index !== this.activeStep) to = index;
    }
    if (to < 0) {
      to = this.activeStep - 1;
      while (this.items[to]?.disabled) to--;
    }
    return to >= 0 ? this.goTo(to, 'back') : false;
  }

  /** Leaves an optional step without completing it. */
  skip(): Promise<boolean> {
    const item = this.current;
    if (!item?.optional || this.activeStep >= this.items.length - 1)
      return Promise.resolve(false);
    this.skippedIds.add(item.id);
    this.completedIds.delete(item.id);
    this.results.delete(item.id);
    this.send('skip', { step: item.id });
    const to = this.activeStep + 1;
    this.trail.push(item.id);
    this.applied = this.items[to]!.id;
    this.moving = 'forward';
    this.activeStep = to;
    this.hydrateRegion(this.items[to]!.id);
    this.arrive(this.items[to]!, { to, step: this.items[to]!.id }, 'next');
    return Promise.resolve(true);
  }

  /** Validates, runs `beforeFinish` and completes the process. */
  async finish(): Promise<boolean> {
    const item = this.current;
    if (!item || this.done) return false;
    if (this.validationMode !== 'none') {
      if (this.validateOn === 'submit') {
        const failed = await this.validateAll();
        if (failed.length && this.validationMode === 'block') {
          await this.goTo(failed[0]!, 'api', true);
          return false;
        }
      } else if (!(await this.validate()).ok && this.validationMode === 'block')
        return this.stay();
    }
    const allowed = await this.guard(
      this.beforeFinish ?? undefined,
      this.activeStep,
      this.items.length,
    );
    if (allowed !== true) return this.stay();
    this.busy = false;
    this.setCompleted(item.id, true);
    this.done = true;
    this.dirtyIds.clear();
    this.send('complete', {
      values: this.data,
      completed: [...this.completedIds],
      skipped: [...this.skippedIds],
    });
    this.speak(this.text('stepperDone'), 'minimal');
    await this.persist();
    this.requestUpdate();
    return true;
  }

  reset(): void {
    this.token++;
    this.busy = false;
    this.done = false;
    this.completedIds.clear();
    this.skippedIds.clear();
    this.visitedIds.clear();
    this.dirtyIds.clear();
    this.results.clear();
    this.acknowledged.clear();
    this.trail = [];
    this.data = {};
    this.applied = '';
    this.activeStep = Math.max(0, this.indexOf(this.defaultStep || 0));
    void this.clearSaved();
    this.requestUpdate();
  }

  setCompleted(id: string, completed: boolean): void {
    if (completed) this.completedIds.add(id);
    else this.completedIds.delete(id);
    this.requestUpdate();
  }

  // ----------------------------------------------------------- editing

  /** Changes fields of one step, for example `{ loading: true }`. */
  updateStep(id: string, patch: Partial<WarStepperStep>): void {
    this.patches.set(id, { ...this.patches.get(id), ...patch });
    this.requestUpdate();
  }

  addStep(step: WarStepperStep, at = this.steps.length): void {
    const steps = [...this.steps];
    steps.splice(at, 0, step);
    this.keepActive();
    this.steps = steps;
  }

  removeStep(id: string): void {
    this.keepActive();
    this.steps = this.steps.filter((step) => step.id !== id);
    this.completedIds.delete(id);
    this.results.delete(id);
  }

  moveStep(id: string, to: number): void {
    const steps = [...this.steps];
    const from = steps.findIndex((step) => step.id === id);
    if (from < 0) return;
    const [step] = steps.splice(from, 1);
    steps.splice(to, 0, step!);
    this.keepActive();
    this.steps = steps;
  }

  private keepActive(): void {
    this.applied = this.current?.id ?? '';
    this.keep = true;
  }

  private keep = false;

  // ------------------------------------------------------------ values

  /** Data of every step, keyed by step id. */
  get values(): Record<string, unknown> {
    return { ...this.data };
  }

  setValue(id: string, value: unknown): void {
    this.data = { ...this.data, [id]: value };
    this.dirtyIds.add(id);
    void this.persist();
    if (this.validateOn === 'change') void this.validate(id);
    // Visibility rules may depend on the value.
    this.keepActive();
    this.requestUpdate();
  }

  isDirty(id?: string): boolean {
    return id ? this.dirtyIds.has(id) : this.dirtyIds.size > 0;
  }

  /** Marks the data as saved. */
  async save(): Promise<void> {
    this.dirtyIds.clear();
    await this.persist();
    this.requestUpdate();
  }

  private onInput(event: Event): void {
    this.interactionVersion++;
    const field = event.composedPath()[0] as HTMLInputElement;
    if (!field?.matches?.(FIELDS)) return;
    const id = this.current?.id;
    if (!id) return;
    const name = field.name || field.id || 'value';
    const value = field.type === 'checkbox' ? field.checked : field.value;
    this.setValue(id, {
      ...(this.data[id] as Record<string, unknown> | undefined),
      [name]: value,
    });
  }

  private fillFields(): void {
    for (const item of this.items) {
      const values = this.data[item.id] as Record<string, unknown> | undefined;
      if (!values) continue;
      for (const field of this.panelElement(
        item.id,
      )?.querySelectorAll<HTMLInputElement>(FIELDS) ?? []) {
        const value = values[field.name || field.id || 'value'];
        if (value === undefined) continue;
        if (field.type === 'checkbox') field.checked = Boolean(value);
        else if (typeof value === 'string' && field.value !== value)
          field.value = value;
      }
    }
  }

  // ------------------------------------------------------- persistence

  getSnapshot(): WarStepperSnapshot {
    const values: Record<string, unknown> = {};
    for (const [id, value] of Object.entries(this.data)) {
      if (this.redact.includes(id)) continue;
      values[id] =
        value && typeof value === 'object'
          ? Object.fromEntries(
              Object.entries(value).filter(
                ([key]) => !this.redact.includes(key),
              ),
            )
          : value;
    }
    return {
      version: this.version,
      at: this.clock ? this.clock() : Date.now(),
      active: this.current?.id ?? '',
      completed: [...this.completedIds],
      visited: [...this.visitedIds],
      skipped: [...this.skippedIds],
      values,
    };
  }

  /** Applies a snapshot, migrating or ignoring an unusable one. */
  restore(snapshot: WarStepperSnapshot): boolean {
    let state: WarStepperSnapshot | null = snapshot;
    const now = this.clock ? this.clock() : Date.now();
    if (this.ttl && now - state.at > this.ttl) return false;
    if (state.version !== this.version)
      state = this.migrate ? this.migrate(state) : null;
    if (!state) return false;
    this.completedIds.clear();
    for (const id of state.completed) this.completedIds.add(id);
    this.visitedIds.clear();
    for (const id of state.visited) this.visitedIds.add(id);
    this.skippedIds.clear();
    for (const id of state.skipped) this.skippedIds.add(id);
    this.data = { ...state.values };
    const index = this.indexOf(state.active);
    if (index >= 0) {
      this.applied = state.active;
      this.activeStep = index;
    }
    this.requestUpdate();
    return true;
  }

  private get area(): WarStepperStorage | null {
    if (typeof this.storage === 'object') return this.storage;
    const view = this.ownerDocument.defaultView;
    const area =
      this.storage === 'session' ? view?.sessionStorage : view?.localStorage;
    if (!area) return null;
    return {
      get: (key) => area.getItem(key),
      set: (key, value) => area.setItem(key, value),
      remove: (key) => area.removeItem(key),
    };
  }

  private async persist(): Promise<void> {
    if (!this.persistKey || !this.ready || this.offered || this.restoring)
      return;
    try {
      const snapshot = this.getSnapshot();
      await this.area?.set(this.persistKey, JSON.stringify(snapshot));
      this.send('save', { at: snapshot.at });
    } catch (error) {
      this.send('error', { code: 'storage', message: String(error) });
    }
  }

  async clearSaved(): Promise<void> {
    if (this.persistKey) await this.area?.remove(this.persistKey);
  }

  private async restoreSaved(): Promise<void> {
    if (!this.persistKey || stepperServerSide()) return;
    const interaction = this.interactionVersion;
    this.restoring = true;
    this.requestUpdate();
    try {
      const raw = await this.area?.get(this.persistKey);
      if (!raw || interaction !== this.interactionVersion || !this.isConnected)
        return;
      const snapshot = JSON.parse(raw) as WarStepperSnapshot;
      if (
        this.resume === 'ask' ||
        this.persistence?.restorePlaceholder === 'prompt'
      ) {
        this.offered = snapshot;
      } else {
        const url = this.route?.read();
        const urlIndex = url ? this.indexOf(url) : -1;
        const restored = this.restore(snapshot);
        if (urlIndex >= 0) this.activeStep = urlIndex;
        if (restored) {
          this.writeUrl('replace');
          this.send('persist-restore', { active: this.current?.id });
          this.speak(this.name(this.activeStep));
        }
      }
    } catch (error) {
      this.send('error', { code: 'storage', message: String(error) });
    } finally {
      this.restoring = false;
      this.requestUpdate();
    }
  }

  /** Answers the resume prompt. */
  answerResume(resume: boolean): void {
    const snapshot = this.offered;
    this.offered = null;
    if (resume && snapshot) {
      const url = this.route?.read();
      const urlIndex = url ? this.indexOf(url) : -1;
      this.restore(snapshot);
      if (urlIndex >= 0) this.activeStep = urlIndex;
      this.writeUrl('replace');
      this.send('persist-restore', { active: this.current?.id });
    } else void this.clearSaved();
    this.requestUpdate();
  }

  // ----------------------------------------------------------- routing

  private get route(): WarStepperRouter | null {
    if (this.router) return this.router;
    const view = this.ownerDocument.defaultView;
    return this.urlSync && this.urlSync !== 'none' && view
      ? urlRouter(view, this.urlSync, this.urlParam)
      : null;
  }

  private writeUrl(mode: 'push' | 'replace'): void {
    const item = this.current;
    if (item) this.route?.write(item.slug ?? item.id, mode);
  }

  /** Reconcile an adapter's client value after attaching server markup. */
  reconcileHydration(clientActiveStep: number): void {
    const index = Math.max(
      0,
      Math.min(this.items.length - 1, Math.trunc(clientActiveStep) || 0),
    );
    if (index === this.activeStep) return;
    this.send('error', {
      code: 'HYDRATION_MISMATCH',
      server: this.activeStep,
      client: index,
    });
    this.activeStep = index;
    this.hydrateRegion(this.items[index]?.id ?? '');
    this.writeUrl('replace');
  }

  /** Reconcile with the current URL using normal navigation guards. */
  fromUrl(): void {
    this.readUrl();
  }

  private readUrl = (): void => {
    const slug = this.route?.read();
    if (!slug) return;
    const to = this.indexOf(slug);
    if (to < 0) {
      this.send('error', {
        code: 'RANGE',
        message: `Unknown URL step ${slug}`,
      });
      this.activeStep = 0;
      this.writeUrl('replace');
      return;
    }
    if (to === this.activeStep) return;
    if (!this.canGoTo(to)) {
      this.send('error', { code: 'locked-step', message: `${slug} is locked` });
      this.writeUrl('replace');
      return;
    }
    void this.goTo(to, 'url');
  };

  // --------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    const unload = (event: Event) => {
      if (this.warnUnsaved && this.isDirty()) event.preventDefault();
    };
    const storage = (event: StorageEvent) => {
      if (this.syncTabs && event.key === this.persistKey && event.newValue)
        this.restore(JSON.parse(event.newValue) as WarStepperSnapshot);
    };
    view?.addEventListener('beforeunload', unload);
    view?.addEventListener('storage', storage);
    const mutations = new MutationObserver(() => this.requestUpdate());
    mutations.observe(this, { childList: true });
    const input = (event: Event) => this.onInput(event);
    this.addEventListener('input', input);
    this.addEventListener('change', input);
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.disposables.add(() => {
      view?.removeEventListener('beforeunload', unload);
      view?.removeEventListener('storage', storage);
      this.removeEventListener('input', input);
      this.removeEventListener('change', input);
      mutations.disconnect();
      this.routed?.();
      this.routed = undefined;
    });
  }

  protected override willUpdate(changed: PropertyValues = new Map()): void {
    super.willUpdate();
    this.collect();
    if (
      !this.hasUpdated &&
      (this.initialActiveStep !== null || this.initialIndex !== 0)
    )
      this.activeStep = this.initialActiveStep ?? this.initialIndex;
    if (this.serverUrl && !this.serverApplied && this.items.length) {
      this.serverApplied = true;
      const slug = serverUrlRouter(
        this.serverUrl,
        this.urlSync && this.urlSync !== 'none' ? this.urlSync : 'path',
        this.urlParam,
      ).read();
      const index = slug ? this.indexOf(slug) : -1;
      if (index >= 0 && this.canGoTo(index)) this.activeStep = index;
    }
    if (this.keep) {
      this.keep = false;
      const index = this.indexOf(this.applied);
      if (index >= 0) this.activeStep = index;
    }
    if (!this.ready && this.items.length && this.defaultStep) {
      const index = this.indexOf(this.defaultStep);
      if (index >= 0) this.activeStep = index;
    }
    if (this.items.length)
      this.activeStep = Math.min(
        Math.max(0, this.activeStep || 0),
        this.items.length - 1,
      );
    const item = this.current;
    if (item) {
      if (changed.has('activeStep') && item.id !== this.applied)
        this.moving = 'forward';
      this.applied = item.id;
      this.visitedIds.add(item.id);
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.ready && this.items.length) {
      this.ready = true;
      this.send('hydrated', {});
      this.hydrateRegion(this.current!.id);
      if (this.hydration === 'eager') this.hydrateAll();
      else if (this.hydrateOn === 'idle')
        this.later('hydrate-idle', () => this.hydrateAll(), 1);
      else if (
        this.hydrateOn === 'visible' &&
        typeof IntersectionObserver !== 'undefined'
      ) {
        const observer = new IntersectionObserver((entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              const id = (entry.target as HTMLElement).dataset.header;
              if (id) this.hydrateRegion(id);
              observer.unobserve(entry.target);
            }
        });
        for (const header of this.renderRoot.querySelectorAll('[data-header]'))
          observer.observe(header);
        this.disposables.add(() => observer.disconnect());
      }
      void this.restoreSaved().then(() => {
        this.readUrl();
        // Gives the first history entry a step to come back to.
        if (this.isConnected && this.route && !this.route.read())
          this.writeUrl('replace');
      });
      this.routed = this.route?.subscribe?.(this.readUrl);
    }
    this.fillFields();
    this.placePanels();
    const statuses = this.items.map((_, i) => this.statusOf(i)).join();
    if (statuses !== this.lastStatuses) {
      if (this.lastStatuses)
        this.send('status-change', { statuses: statuses.split(',') });
      this.lastStatuses = statuses;
    }
    this.setAttribute('data-war-step', this.current?.id ?? '');
    this.setAttribute(
      'data-war-state',
      this.done ? 'done' : this.busy ? 'pending' : 'idle',
    );
    if (this.debug && !this.warned && this.items.length) {
      this.warned = true;
      for (const problem of this.audit()) {
        if (this.suppress?.includes(problem.type)) continue;
        this.send('error', { code: problem.type, message: problem.message });
        const text = `war-stepper: ${problem.message}`;
        if (this.warningLevel === 'warn') console.warn(text);
        else if (this.warningLevel === 'error') console.error(text);
        else if (this.warningLevel === 'throw') throw new Error(text);
      }
    }
  }

  /** Attach a region once; used by idle, visibility and navigation triggers. */
  hydrateRegion(id: string): void {
    if (
      stepperServerSide() ||
      !this.ready ||
      !this.items.some((item) => item.id === id) ||
      this.hydratedRegions.has(id)
    )
      return;
    this.hydratedRegions.add(id);
    const detail = { region: id };
    this.onHydrated?.(detail);
    this.send('region-hydrated', detail);
    if (
      this.hydratedRegions.size === this.items.length &&
      !this.hydrationDone
    ) {
      this.hydrationDone = true;
      this.onHydrated?.({ region: 'stepper' });
      this.send('region-hydrated', { region: 'stepper' });
    }
    this.requestUpdate();
  }

  private hydrateAll(): void {
    for (const item of this.items) this.hydrateRegion(item.id);
  }

  /** Whether a panel's optional client behaviour is attached. */
  isRegionHydrated(id: string): boolean {
    return this.hydratedRegions.has(id);
  }

  private domId(id: string, part: string): string {
    return `${this.idPrefix}-${part}-${encodeURIComponent(id)}`;
  }

  private templateValue(
    template: WarStepperTemplate | null | undefined,
    index: number,
  ): Node | string | undefined {
    if (!template || this.failedTemplates.has(template)) return undefined;
    try {
      return template(this.context(index));
    } catch (error) {
      if (!this.templateErrorBoundary) throw error;
      this.failedTemplates.add(template);
      // Lit's development marker is absent from its production distribution.
      if (this.devWarnings && 'litIssuedWarnings' in globalThis)
        console.warn('war-stepper template failed', error);
      this.send('template-error', { index, message: String(error) });
      return undefined;
    }
  }

  /** Allow a corrected template to run again without remounting the stepper. */
  resetTemplates(): void {
    this.failedTemplates.clear();
    this.panels.clear();
    this.requestUpdate();
  }

  /** Mistakes in the steps, as data. */
  audit(): WarStepperProblem[] {
    const problems: WarStepperProblem[] = [];
    if (!this.items.length)
      problems.push({ type: 'empty', message: 'There are no steps.' });
    if (!this.label)
      problems.push({
        type: 'missing-name',
        message: 'Set label so the stepper has a name.',
      });
    const seen = new Set<string>();
    for (const item of this.items) {
      if (seen.has(item.id))
        problems.push({
          type: 'duplicate-id',
          message: `Two steps use the id ${item.id}.`,
        });
      seen.add(item.id);
      if (!item.label)
        problems.push({
          type: 'missing-label',
          message: `Step ${item.id} has no label.`,
        });
    }
    return problems;
  }

  getState(): WarStepperState {
    return {
      active: this.activeStep,
      id: this.current?.id ?? '',
      count: this.items.length,
      statuses: this.items.map((_, i) => this.statusOf(i)),
      completed: [...this.completedIds],
      skipped: [...this.skippedIds],
      visited: [...this.visitedIds],
      pending: this.busy,
      finished: this.done,
    };
  }

  /** `on('step-change', fn)`; returns the function that stops it. */
  on(
    type: string,
    listener: (event: CustomEvent) => void,
    options?: AddEventListenerOptions,
  ): () => void {
    const handler = listener as EventListener;
    this.addEventListener(`war-${type}`, handler, options);
    return () => this.removeEventListener(`war-${type}`, handler);
  }

  once(type: string, listener: (event: CustomEvent) => void): () => void {
    return this.on(type, listener, { once: true });
  }

  private name(index: number): string {
    return (
      this.items[index]?.label ??
      this.text('stepperStep', { index: this.format(index + 1) })
    );
  }

  private statusText(status: WarStepperStatus): string {
    return (
      this.statuses?.[status]?.label ??
      this.text(`stepper${status.charAt(0).toUpperCase()}${status.slice(1)}`)
    );
  }

  asText(): string[] {
    return this.items.map(
      (_, i) =>
        `${this.format(i + 1)}. ${this.name(i)}: ${this.statusText(this.statusOf(i))}`,
    );
  }

  /** How many steps are in each status. */
  getSummary(): string {
    return this.text('stepperSummary', {
      done: this.format(
        this.items.filter((item) => this.completedIds.has(item.id)).length,
      ),
      count: this.format(this.items.length),
      errors: this.format(
        this.items.filter((_, i) => this.statusOf(i) === 'error').length,
      ),
    });
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      ArrowRight: this.text('stepperKeyNext'),
      ArrowLeft: this.text('stepperKeyPrev'),
      Home: this.text('stepperKeyFirst'),
      End: this.text('stepperKeyLast'),
      Enter: this.text('stepperKeyOpen'),
    };
  }

  // ---------------------------------------------------------- handlers

  private onKey(event: KeyboardEvent): void {
    const headers = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('[data-header]'),
    );
    const at = headers.indexOf(event.target as HTMLElement);
    if (at < 0) return;
    const vertical = this.shownOrientation === 'vertical';
    const rtl = !vertical && this.direction === 'rtl';
    const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    let to: number;
    if (event.key === forward) to = (at + 1) % headers.length;
    else if (event.key === backward)
      to = (at - 1 + headers.length) % headers.length;
    else if (event.key === 'Home') to = 0;
    else if (event.key === 'End') to = headers.length - 1;
    else return;
    event.preventDefault();
    for (const header of headers) header.tabIndex = -1;
    headers[to]!.tabIndex = 0;
    headers[to]!.focus();
    if (this.activation === 'auto')
      void this.goTo(headers[to]!.dataset.header!, 'keyboard');
  }

  private onPointerDown(event: PointerEvent): void {
    if (!this.swipe) return;
    if ((event.target as Element).closest?.(`${FIELDS},button`)) return;
    this.swipeFrom = { x: event.clientX, id: event.pointerId };
  }

  private onPointerMove(event: PointerEvent): void {
    if (this.swipeFrom?.id !== event.pointerId) return;
    let dx = event.clientX - this.swipeFrom.x;
    const forward = this.direction === 'rtl' ? dx > 0 : dx < 0;
    const target = this.activeStep + (forward ? 1 : -1);
    // Resist where there is nowhere to go.
    if (!(forward ? this.items[target] : this.canGoTo(target))) dx *= 0.2;
    this.style.setProperty('--_over', `${dx}px`);
  }

  private onPointerUp(event: PointerEvent): void {
    const from = this.swipeFrom;
    this.swipeFrom = null;
    this.style.removeProperty('--_over');
    if (from?.id !== event.pointerId) return;
    const dx = event.clientX - from.x;
    if (Math.abs(dx) < 60) return;
    const forward = this.direction === 'rtl' ? dx > 0 : dx < 0;
    if (forward) void this.next('swipe');
    else void this.goTo(this.activeStep - 1, 'swipe');
  }

  // ------------------------------------------------------------ render

  get shownOrientation(): 'horizontal' | 'vertical' {
    return this.verticalBelow &&
      this.hostWidth &&
      this.hostWidth < this.verticalBelow
      ? 'vertical'
      : this.orientation;
  }

  get shownVariant(): WarStepperVariant {
    return this.mobileBelow &&
      this.hostWidth &&
      this.hostWidth < this.mobileBelow
      ? 'mobile-text'
      : this.variant;
  }

  private marker(index: number, status: WarStepperStatus): unknown {
    const item = this.items[index]!;
    const own =
      item.template ?? this.stateTemplates?.[status] ?? this.indicatorTemplate;
    const custom = this.templateValue(own, index);
    if (custom !== undefined) return custom;
    if (status === 'loading') return html`<span class="spinner"></span>`;
    const icons: Record<string, string> = {
      completed: '✓',
      error: '!',
      warning: '!',
      skipped: '↷',
      ...this.statusIcons,
    };
    const glyph =
      this.statuses?.[status]?.icon ??
      icons[status] ??
      item.icon ??
      marker(
        index + 1,
        this.numbering,
        this.markerFormat ?? ((value) => this.format(value)),
      );
    return html`<span class="glyph" aria-hidden="true">${glyph}</span>`;
  }

  private header(index: number, position: number): TemplateResult {
    const item = this.items[index]!;
    const status = this.statusOf(index);
    const active = index === this.activeStep;
    const tabs = this.pattern === 'tabs';
    const reachable = this.canGoTo(index) && this.headerClickable;
    const colour = this.statuses?.[status]?.color;
    const custom = this.templateValue(this.headerTemplate, index);
    return html`<button
      type="button"
      class="header ${item.className ?? ''} ${this.stateClasses?.[status] ?? ''}"
      part="header"
      style=${item.style ?? nothing}
      id=${this.domId(item.id, 'header')}
      aria-controls=${this.domId(item.id, 'panel')}
      data-war-a11y-test="header"
      data-header=${item.id}
      role=${tabs ? 'tab' : nothing}
      aria-selected=${tabs ? String(active) : nothing}
      aria-current=${!tabs && active ? 'step' : nothing}
      aria-disabled=${item.disabled ? 'true' : nothing}
      ?data-locked=${!reachable}
      tabindex=${active || (position === 0 && this.done) ? '0' : '-1'}
      title=${item.tooltip ?? nothing}
      @click=${() => {
        if (reachable) void this.goTo(index, 'header');
      }}
    >
      ${
        custom ??
        html`<span
            class="marker"
            part="indicator"
            style=${colour ? `border-color:${colour}` : nothing}
          >
            ${
              item.progress === undefined
                ? nothing
                : html`<span class="ring" style="--_p:${item.progress}"></span>`
            }
            ${this.marker(index, status)}
            ${
              item.badge === undefined
                ? nothing
                : html`<span class="badge">${item.badge}</span>`
            }
          </span>
          <span class="texts" part="label">
            <span class="label">
              ${this.templateValue(this.labelTemplate, index) ?? this.isolate(this.name(index))}
            </span>
            ${
              item.sublabel
                ? html`<span class="sub">${this.isolate(item.sublabel)}</span>`
                : nothing
            }
            ${
              item.optional
                ? html`<span class="sub">${this.text('stepperOptional')}</span>`
                : nothing
            }
            ${
              item.description
                ? html`<span class="sub"
                    >${this.isolate(item.description)}</span
                  >`
                : nothing
            }
            ${
              typeof item.error === 'string'
                ? html`<span class="sub">${item.error}</span>`
                : item.warning
                  ? html`<span class="sub">${item.warning}</span>`
                  : nothing
            }
          </span>`
      }
      <span class="sr-only">${this.statusText(status)}</span>
    </button>`;
  }

  private list(): TemplateResult {
    const count = this.items.length;
    const vertical = this.shownOrientation === 'vertical';
    let order = collapseSteps(count, this.activeStep, this.maxVisible);
    let before = 0;
    let after = 0;
    if (this.virtualize && count > 40) {
      const first = this.scrolled || Math.max(0, this.activeStep - 10);
      const start = Math.max(0, Math.min(count - 30, first));
      order = Array.from({ length: 30 }, (_, i) => start + i);
      before = start;
      after = count - start - 30;
    }
    const spacer = (n: number) =>
      n > 0
        ? html`<li
            aria-hidden="true"
            style=${vertical ? `block-size:${n * 48}px` : `inline-size:${n * 140}px;flex:none`}
          ></li>`
        : nothing;
    return html`<ol
      part="list"
      role=${this.pattern === 'tabs' ? 'tablist' : nothing}
      aria-label=${this.label || this.text('stepperLabel')}
      style=${this.virtualize && vertical ? 'max-block-size:20rem;overflow:auto' : nothing}
      @keydown=${(event: KeyboardEvent) => this.onKey(event)}
      @scroll=${(event: Event) => {
        if (!this.virtualize) return;
        const list = event.target as HTMLElement;
        this.scrolled = Math.floor(
          vertical ? list.scrollTop / 48 : list.scrollLeft / 140,
        );
        this.requestUpdate();
      }}
    >
      ${spacer(before)}
      ${repeat(
        order,
        (index) =>
          index < 0 ? `gap-${order.indexOf(index)}` : this.items[index]!.id,
        (index, position) => {
          if (index < 0) return html`<li class="gap" aria-hidden="true">…</li>`;
          const item = this.items[index]!;
          const fill =
            item.progress ?? (this.completedIds.has(item.id) ? 100 : 0);
          return html`<li
            part="item"
            role=${this.pattern === 'tabs' ? 'presentation' : nothing}
            data-status=${this.statusOf(index)}
          >
            ${this.header(index, position)}
            ${this.inlineContent && vertical ? this.panel(index) : nothing}
            ${
              index < count - 1
                ? this.connectorTemplate
                  ? (this.templateValue(this.connectorTemplate, index) ??
                    html`<span
                      class="connector"
                      part="connector"
                      aria-hidden="true"
                    ></span>`)
                  : html`<span
                      class="connector"
                      part="connector"
                      aria-hidden="true"
                      style="--_c:${fill}"
                    ></span>`
                : nothing
            }
          </li>`;
        },
      )}
      ${spacer(after)}
    </ol>`;
  }

  private mobile(variant: WarStepperVariant): TemplateResult {
    const count = this.items.length;
    const percent = count ? ((this.activeStep + 1) / count) * 100 : 0;
    const text = this.text('stepperAnnounce', {
      index: this.format(this.activeStep + 1),
      count: this.format(count),
      name: this.name(this.activeStep),
    });
    return html`<div class="mobile" part="list">
      ${
        variant === 'mobile-dots'
          ? html`<div class="dots" role="img" aria-label=${text}>
              ${this.items.map(
                (_, i) => html`<i ?data-on=${i === this.activeStep}></i>`,
              )}
            </div>`
          : variant === 'mobile-text'
            ? html`<strong>${text}</strong>`
            : html`<div
                class="bar"
                role="progressbar"
                aria-label=${text}
                aria-valuemin="0"
                aria-valuemax=${count}
                aria-valuenow=${this.activeStep + 1}
              >
                <span style="inline-size:${percent}%"></span>
              </div>`
      }
    </div>`;
  }

  private panel(index: number): TemplateResult {
    const item = this.items[index]!;
    const active = index === this.activeStep && !this.done;
    return html`<div
      class="panel"
      part="panel"
      id=${this.domId(item.id, 'panel')}
      aria-labelledby=${this.domId(item.id, 'header')}
      data-war-a11y-test="panel"
      data-panel=${item.id}
      role=${this.pattern === 'tabs' ? 'tabpanel' : 'group'}
      aria-label=${this.name(index)}
      tabindex="-1"
      ?hidden=${!active}
      ?inert=${!active}
    >
      ${item.element ? html`<slot name="panel-${item.id}"></slot>` : nothing}
      ${
        item.render || this.panelTemplate
          ? html`<div data-content=${item.id}></div>`
          : html`<div data-content=${item.id}>${active || (this.ready && !this.lazy && this.panelMode === 'keep') || (this.ready && this.visitedIds.has(item.id) && this.panelMode !== 'unmount') ? item.content : nothing}</div>`
      }
    </div>`;
  }

  /** Builds, keeps or removes the content of data-driven panels. */
  private placePanels(): void {
    for (const [index, item] of this.items.entries()) {
      const host = this.renderRoot.querySelector<HTMLElement>(
        `[data-content="${item.id}"]`,
      );
      if (!host) continue;
      const active = index === this.activeStep && !this.done;
      const make = item.render ?? this.panelTemplate;
      if (!make && !item.element) continue;
      if (
        this.hydration === 'progressive' &&
        !this.hydratedRegions.has(item.id)
      )
        continue;
      const visible =
        (!this.lazy && this.panelMode === 'keep') ||
        (this.panelMode === 'lazy' && this.visitedIds.has(item.id)) ||
        active;
      if (item.element) {
        const template = item.element.querySelector(':scope > template');
        if (!template) continue;
        const stamped = item.element.querySelector(':scope > [data-stamped]');
        if (active && !stamped) {
          const box = this.ownerDocument.createElement('div');
          box.setAttribute('data-stamped', '');
          box.append((template as HTMLTemplateElement).content.cloneNode(true));
          item.element.append(box);
        } else if (!active && stamped && this.panelMode === 'unmount')
          stamped.remove();
        continue;
      }
      if (!visible) {
        if (this.panelMode === 'unmount') this.panels.delete(item.id);
        host.replaceChildren();
        continue;
      }
      let node = this.panels.get(item.id);
      if (!node) {
        const made = this.templateValue(make, index) ?? item.content ?? '';
        node =
          typeof made === 'string'
            ? this.ownerDocument.createTextNode(made)
            : made;
        this.panels.set(item.id, node);
      }
      if (node.parentNode !== host) host.replaceChildren(node);
    }
  }

  private feedback(): TemplateResult | typeof nothing {
    const item = this.current;
    const result = item ? this.results.get(item.id) : undefined;
    if (!result) return nothing;
    const list = (issues: WarStepperIssue[]) =>
      html`<ul>
        ${issues.map(
          (found) =>
            html`<li>
              <a
                href="#"
                @click=${(event: Event) => {
                  event.preventDefault();
                  this.panelElement(item!.id)
                    ?.querySelector<HTMLElement>(
                      found.field
                        ? `[name="${found.field}"],#${found.field}`
                        : FIELDS,
                    )
                    ?.focus();
                }}
                >${found.message}</a
              >
            </li>`,
        )}
      </ul>`;
    return html`${
      result.errors.length
        ? html`<div class="errors" part="errors" role="alert" tabindex="-1">
            ${list(result.errors)}
          </div>`
        : nothing
    }${
      result.warnings.length && !this.acknowledged.has(item!.id)
        ? html`<div class="warnings" part="errors" role="status">
            ${list(result.warnings)}
            <button type="button" @click=${() => this.acknowledge()}>
              ${this.text('stepperAcknowledge')}
            </button>
          </div>`
        : nothing
    }`;
  }

  private actionBar(): unknown {
    if (this.actionsTemplate && this.current) {
      const custom = this.templateValue(this.actionsTemplate, this.activeStep);
      if (custom !== undefined) return custom;
    }
    if (!this.actions) return nothing;
    const labels = this.actionLabels ?? {};
    const last = this.activeStep === this.items.length - 1;
    return html`<div class="actions" part="actions">
      <button
        type="button"
        ?disabled=${this.activeStep === 0 || this.done}
        @click=${() => void this.back()}
      >
        ${labels.back ?? this.text('stepperBack')}
      </button>
      ${
        this.current?.optional && !last
          ? html`<button type="button" @click=${() => void this.skip()}>
              ${labels.skip ?? this.text('stepperSkip')}
            </button>`
          : nothing
      }
      <button
        type="button"
        class="primary"
        ?disabled=${this.busy || this.done}
        @click=${() => void this.next()}
      >
        ${
          this.busy
            ? this.text('kitLoading')
            : last
              ? (labels.finish ?? this.text('stepperFinish'))
              : (labels.next ?? this.text('stepperNext'))
        }
      </button>
    </div>`;
  }

  protected override render(): TemplateResult {
    const empty = !this.items.length;
    const status = this.error
      ? this.renderStatus(false)
      : this.loading || empty
        ? this.renderStatus(empty)
        : null;
    const variant = this.shownVariant;
    const vertical = this.shownOrientation === 'vertical';
    const inline = this.inlineContent && vertical;
    const mobile = variant.startsWith('mobile');
    const body = status
      ? status
      : html`<div
          class="root"
          data-orientation=${vertical ? 'vertical' : 'horizontal'}
          data-variant=${variant}
          data-labels=${this.labelPlacement}
          data-connector=${this.connector}
          data-size=${this.size}
          data-transition=${(!this.ready && !this.animateOnMount) || (this.ready && this.reducedMotion) ? 'none' : this.transition}
          data-direction=${this.moving}
          dir=${this.direction}
          ?data-inline=${inline}
        >
          ${
            this.offered
              ? html`<div class="warnings" role="status">
                  ${this.text('stepperResume')}
                  <button type="button" @click=${() => this.answerResume(true)}>
                    ${this.text('stepperResumeYes')}
                  </button>
                  <button
                    type="button"
                    @click=${() => this.answerResume(false)}
                  >
                    ${this.text('stepperResumeNo')}
                  </button>
                </div>`
              : nothing
          }
          ${
            mobile
              ? this.mobile(variant)
              : variant === 'progress'
                ? html`${this.mobile('mobile-progress')}${this.list()}`
                : this.list()
          }
          ${
            this.summary
              ? html`<div class="summary" role="status">
                  ${this.getSummary()}
                </div>`
              : nothing
          }
          <slot name="summary"></slot>
          <div class="panels" aria-busy=${this.restoring ? 'true' : 'false'}>
            ${this.restoring && this.persistence?.restorePlaceholder === 'skeleton' ? html`<div class="restore-placeholder" role="status">${this.text('kitLoading')}</div>` : nothing}
            <div
              @pointerdown=${(e: PointerEvent) => this.onPointerDown(e)}
              @pointermove=${(e: PointerEvent) => this.onPointerMove(e)}
              @pointerup=${(e: PointerEvent) => this.onPointerUp(e)}
              @pointercancel=${(e: PointerEvent) => this.onPointerUp(e)}
            >
              ${inline ? nothing : this.items.map((_, i) => this.panel(i))}
              ${this.done ? html`<slot name="completed">${this.text('stepperDone')}</slot>` : nothing}
            </div>
            ${this.feedback()}
            <slot name="actions">${this.actionBar()}</slot>
          </div>
        </div>`;
    const fallback = this.noJsFallback
      ? html`<nav aria-label=${this.label || 'Steps'}>
            ${this.items.map((item, index) => html`<a href="#${this.domId(item.id, 'static')}" aria-current=${index === this.activeStep ? 'step' : nothing}>${item.label}</a>`)}
          </nav>
          ${this.items.map(
            (item) =>
              html`<section id=${this.domId(item.id, 'static')} tabindex="-1">
                <h2>${item.label}</h2>
                ${item.content}
              </section>`,
          )}`
      : nothing;
    return this.kit(html`${body}${fallback}${this.renderExtras()}`);
  }
}

defineWarElement('stepper', WarStepper);

declare global {
  interface HTMLElementTagNameMap {
    'war-stepper': WarStepper;
  }
}
