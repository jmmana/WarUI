import {
  html,
  nothing,
  svg,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { defaultTrueConverter } from '../../base/converters.js';
import {
  fillVariables,
  holePath,
  keyCaps,
  matchesRule,
  parseMarkdown,
  placeCard,
  safeHref,
  validateSteps,
  type WarTourBox,
  type WarTourContext,
  type WarTourDefinition,
  type WarTourPlacement,
  type WarTourRule,
  type WarTourShape,
  type WarTourStep,
  type WarTourTarget,
  type WarTourToken,
} from './tour-model.js';
import { tourStyles } from './tour-styles.js';
import { en as tourMessages } from '@warlockcode/warui-core/i18n/messages/tour';
import { registerMessages } from '../../base/messages.js';

registerMessages('tour', 'en', tourMessages);

export type WarTourCause =
  | 'api'
  | 'button'
  | 'keyboard'
  | 'overlay'
  | 'auto'
  | 'url'
  | 'trigger'
  | 'action'
  | 'timer'
  | 'swipe';

export interface WarTourState {
  open: boolean;
  paused: boolean;
  tour: string;
  index: number;
  step: string;
  count: number;
  completed: string[];
}

export interface WarTourTask {
  id: string;
  label: string;
  tour?: string;
  href?: string;
  done?: boolean;
}

export interface WarTourAnnouncement {
  id: string;
  title: string;
  text?: string;
  date?: string;
  tour?: string;
}

export interface WarTourDiscovery {
  feature: string;
  after: number;
  title: string;
  tour?: string;
}

export interface WarTourPath {
  id: string;
  label: string;
  tour: string;
  checklist?: readonly WarTourTask[];
}

export interface WarTourTrigger {
  event: string;
  tour: string;
  max?: number;
}

export type WarTourTemplate = (
  step: WarTourStep,
  index: number,
) => TemplateResult | string;

interface Memory {
  done: Record<string, string>;
  hidden: string[];
  views: Record<string, number>;
  tasks: string[];
  read: string[];
  dismissed: string[];
  resume: { tour: string; index: number } | null;
}

const emptyMemory = (): Memory => ({
  done: {},
  hidden: [],
  views: {},
  tasks: [],
  read: [],
  dismissed: [],
  resume: null,
});

/**
 * @tag war-tour
 *
 * Guided tours, checklists and onboarding prompts.
 *
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The tour opened or closed.
 * @fires war-before-start - Cancelable.
 * @fires war-tour-start - A tour began.
 * @fires war-before-step - Cancelable; `detail.wait(promise)` delays the step.
 * @fires war-step-change - Another step is showing.
 * @fires war-tour-end - Finished, skipped or closed.
 * @fires war-action - A custom button was chosen.
 * @fires war-navigate - The next step is on another route.
 * @fires war-missing-target - A target could not be found.
 * @fires war-answer - A step form was completed.
 * @fires war-feedback - The closing question was answered.
 * @fires war-checklist-change - A task was completed.
 * @fires war-sandbox - Practice data should be loaded or reset.
 * @fires war-interaction - Local usage hook; nothing is sent anywhere.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-error - Something failed.
 * @csspart base
 * @csspart overlay
 * @csspart spotlight
 * @csspart popover
 * @csspart content
 * @csspart controls
 * @slot body - Extra content of the current step when it sets `slot`.
 * @slot header - Extra header content.
 * @slot footer - Extra footer content.
 * @slot empty - Content of the empty state.
 * @slot tooltip - Extra help next to the controls.
 */
export class WarTour extends WarKitElement {
  static readonly suffix = 'tour';

  static override styles = [WarKitElement.styles as never, tourStyles];

  static override properties = {
    ...WarKitElement.properties,
    steps: { type: Array },
    tours: { type: Object },
    tour: {},
    opened: { type: Boolean, attribute: 'open', reflect: true },
    index: { type: Number, reflect: true },
    context: { type: Object },
    variables: { type: Object },
    mode: { reflect: true },
    overlay: { converter: defaultTrueConverter },
    spotlightPadding: { type: Number, attribute: 'spotlight-padding' },
    spotlightRadius: { type: Number, attribute: 'spotlight-radius' },
    shape: {},
    pulse: { type: Boolean },
    placement: {},
    flip: { converter: defaultTrueConverter },
    arrow: {},
    scrollIntoViewOnStep: {
      attribute: 'scroll-into-view',
      converter: defaultTrueConverter,
    },
    overlayClick: { attribute: 'overlay-click' },
    closeOnEsc: { attribute: 'close-on-esc', converter: defaultTrueConverter },
    container: {},
    animation: { converter: defaultTrueConverter },
    duration: { type: Number },
    easing: {},
    entrance: {},
    mobileLayout: { attribute: 'mobile-layout' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    nextLabel: { attribute: 'next-label' },
    prevLabel: { attribute: 'prev-label' },
    finishLabel: { attribute: 'finish-label' },
    skippable: { converter: defaultTrueConverter },
    confirmClose: { type: Boolean, attribute: 'confirm-close' },
    progress: {},
    maxDots: { type: Number, attribute: 'max-dots' },
    jumpable: {},
    showNumber: { type: Boolean, attribute: 'show-number' },
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    delay: { type: Number },
    pausable: { type: Boolean },
    dontShowAgain: { type: Boolean, attribute: 'dont-show-again' },
    version: {},
    autoStart: { type: Boolean, attribute: 'auto-start' },
    urlParam: { attribute: 'url-param' },
    route: {},
    audience: { type: Object },
    schedule: { type: Object },
    maxViews: { type: Number, attribute: 'max-views' },
    cap: { type: Number },
    startGuards: { type: Array, attribute: 'start-guards' },
    triggers: { type: Array },
    launcher: { type: Boolean },
    page: {},
    preview: { type: Boolean },
    checklist: { type: Array },
    celebrate: { type: Boolean },
    announcements: { type: Array },
    discovery: { type: Object },
    remind: { type: Boolean },
    paths: { type: Array },
    sandbox: { type: Object },
    feedback: {},
    pattern: {},
    form: {},
    logo: {},
    logoAlt: { attribute: 'logo-alt' },
    hideHeader: { type: Boolean, attribute: 'hide-header' },
    hideClose: { type: Boolean, attribute: 'hide-close' },
    stepTemplate: { attribute: false },
  };

  declare steps: readonly WarTourStep[];
  declare tours: Record<string, WarTourDefinition> | null;
  declare tour: string;
  declare opened: boolean;
  declare index: number;
  declare context: WarTourContext | null;
  declare variables: Record<string, string | number | Date> | null;
  declare mode: 'overlay' | 'inline';
  declare overlay: boolean;
  declare spotlightPadding: number;
  declare spotlightRadius: number;
  declare shape: WarTourShape;
  declare pulse: boolean;
  declare placement: WarTourPlacement;
  declare flip: boolean;
  declare arrow: 'arrow' | 'line' | 'none';
  declare scrollIntoViewOnStep: boolean;
  declare overlayClick: 'none' | 'close' | 'next';
  declare closeOnEsc: boolean;
  declare container: string;
  declare animation: boolean;
  declare duration: number;
  declare easing: string;
  declare entrance: 'fade' | 'slide' | 'scale' | 'none';
  declare mobileLayout: 'sheet' | 'popover';
  declare mobileBreakpoint: number;
  declare nextLabel: string;
  declare prevLabel: string;
  declare finishLabel: string;
  declare skippable: boolean;
  declare confirmClose: boolean;
  declare progress: 'count' | 'dots' | 'bar' | 'none';
  declare maxDots: number;
  declare jumpable: 'none' | 'visited' | 'all';
  declare showNumber: boolean;
  declare autoAdvance: boolean;
  declare delay: number;
  declare pausable: boolean;
  declare dontShowAgain: boolean;
  declare version: string;
  declare autoStart: boolean;
  declare urlParam: string;
  declare route: string;
  declare audience: WarTourRule | null;
  declare schedule: { from?: string; until?: string } | null;
  declare maxViews: number;
  declare cap: number;
  declare startGuards: readonly ('modal' | 'typing' | 'dirty')[] | null;
  declare triggers: readonly WarTourTrigger[] | null;
  declare launcher: boolean;
  declare page: string;
  declare preview: boolean;
  declare checklist: readonly WarTourTask[] | null;
  declare celebrate: boolean;
  declare announcements: readonly WarTourAnnouncement[] | null;
  declare discovery: WarTourDiscovery | null;
  declare remind: boolean;
  declare paths: readonly WarTourPath[] | null;
  declare sandbox: Record<string, unknown> | null;
  declare feedback: string;
  declare pattern: '' | 'form';
  declare form: string;
  declare logo: string;
  declare logoAlt: string;
  declare hideHeader: boolean;
  declare hideClose: boolean;
  declare stepTemplate: WarTourTemplate | null;

  private memory: Memory | null = null;
  private registry: Record<string, WarTourDefinition> = {};
  private paused = false;
  private waiting = false;
  private confirming = false;
  private held = false;
  private hint = '';
  private celebration = '';
  private asking = false;
  private panel: 'launcher' | 'news' | null = null;
  private prompt: 'remind' | 'discovery' | null = null;
  private trail: number[] = [];
  private visited = new Set<number>();
  private answers: Record<string, string | boolean> = {};
  private queue: string[] = [];
  private shown = 0;
  private fired: Record<string, number> = {};
  private used = new Set<string>();
  private run = 0;
  private opener: Element | null = null;
  private detach: (() => void)[] = [];
  private boxes: WarTourBox[] = [];
  private touchX: number | null = null;
  private side: WarTourPlacement = 'bottom';
  /** A tour is running, so `open` turned off from outside must end it. */
  private active = false;
  private reportedOpen = false;

  constructor() {
    super();
    this.steps = [];
    this.tours = null;
    this.tour = '';
    this.opened = false;
    this.index = 0;
    this.context = null;
    this.variables = null;
    this.mode = 'overlay';
    this.overlay = true;
    this.spotlightPadding = 8;
    this.spotlightRadius = 8;
    this.shape = 'rect';
    this.pulse = false;
    this.placement = 'bottom';
    this.flip = true;
    this.arrow = 'arrow';
    this.scrollIntoViewOnStep = true;
    this.overlayClick = 'none';
    this.closeOnEsc = true;
    this.container = '';
    this.animation = true;
    this.duration = 200;
    this.easing = 'ease';
    this.entrance = 'fade';
    this.mobileLayout = 'sheet';
    this.mobileBreakpoint = 600;
    this.nextLabel = '';
    this.prevLabel = '';
    this.finishLabel = '';
    this.skippable = true;
    this.confirmClose = false;
    this.progress = 'count';
    this.maxDots = 12;
    this.jumpable = 'visited';
    this.showNumber = false;
    this.autoAdvance = false;
    this.delay = 5000;
    this.pausable = false;
    this.dontShowAgain = false;
    this.version = '1';
    this.autoStart = false;
    this.urlParam = 'tour';
    this.route = '';
    this.audience = null;
    this.schedule = null;
    this.maxViews = 0;
    this.cap = 0;
    this.startGuards = null;
    this.triggers = null;
    this.launcher = false;
    this.page = '';
    this.preview = false;
    this.checklist = null;
    this.celebrate = false;
    this.announcements = null;
    this.discovery = null;
    this.remind = false;
    this.paths = null;
    this.sandbox = null;
    this.feedback = '';
    this.pattern = '';
    this.form = '';
    this.logo = '';
    this.logoAlt = '';
    this.hideHeader = false;
    this.hideClose = false;
    this.stepTemplate = null;
  }

  // ---- data ----------------------------------------------------------------

  private get saved(): Memory {
    this.memory ??= { ...emptyMemory(), ...this.load({}) };
    return this.memory;
  }

  private save(): void {
    if (!this.preview) this.store(this.saved);
  }

  /** The definition being run: a named tour or the `steps` property. */
  private get definition(): WarTourDefinition {
    return (
      this.registry[this.tour] ??
      this.tours?.[this.tour] ?? {
        steps: this.adapt(this.steps, this.steps),
        version: this.version,
        audience: this.audience ?? undefined,
        from: this.schedule?.from,
        until: this.schedule?.until,
        maxViews: this.maxViews,
      }
    );
  }

  /** All steps of the current tour. */
  get allSteps(): readonly WarTourStep[] {
    if (this.pattern === 'form') return this.formSteps();
    const steps = this.definition.steps;
    return Array.isArray(steps) ? (steps as readonly WarTourStep[]) : [];
  }

  private exists = (selector: string): boolean => {
    try {
      return Boolean(this.ownerDocument.querySelector(selector));
    } catch {
      return false;
    }
  };

  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }

  private allowed(rule: WarTourRule | undefined): string {
    return matchesRule(rule, this.context ?? {}, this.exists, this.now());
  }

  /** Indexes of the steps whose conditions hold. */
  get visibleSteps(): number[] {
    return this.allSteps.flatMap((step, index) =>
      this.allowed(step.when) ? [] : [index],
    );
  }

  /** The step that is showing. */
  get current(): WarTourStep | undefined {
    return this.allSteps[this.index];
  }

  private formSteps(): WarTourStep[] {
    const form = this.form ? this.ownerDocument.querySelector(this.form) : null;
    if (!form) return [];
    const fields = [
      ...form.querySelectorAll<HTMLInputElement>('input, select, textarea'),
    ].filter((field) => field.name && field.type !== 'hidden');
    const name = (field: HTMLInputElement) =>
      field.labels?.[0]?.textContent?.trim() || field.name;
    return [
      ...fields.map((field) => ({
        id: field.name,
        title: name(field),
        text: field.dataset['tip'] ?? '',
        target: field,
        interactive: true,
        advanceWhen: field.required ? { minLength: 1 } : undefined,
        hint: this.text('tourRequired', { name: name(field) }),
      })),
      {
        id: 'summary',
        title: this.text('tourSummary'),
        list: fields.map((field) => `${name(field)}: ${field.value || '—'}`),
      },
    ];
  }

  private fill(text = ''): string {
    return fillVariables(text, this.variables ?? {}, (value) =>
      this.format(value),
    );
  }

  /** Problems found in the current steps. */
  validate(): string[] {
    return validateSteps(this.allSteps, this.exists);
  }

  /** Adds a named tour. */
  register(name: string, definition: WarTourDefinition): void {
    this.registry[name] = definition;
    this.requestUpdate();
  }

  /** Reads a tour from JSON text or data; returns false when unusable. */
  loadTour(source: unknown, name = ''): boolean {
    let data: unknown = source;
    try {
      if (typeof source === 'string') data = JSON.parse(source);
      const definition = (
        Array.isArray(data) ? { steps: data } : data
      ) as WarTourDefinition;
      if (
        !Array.isArray(definition?.steps) ||
        definition.steps.some(
          (step: WarTourStep | null) => typeof step?.title !== 'string',
        )
      )
        throw new TypeError('A tour needs steps with titles');
      if (name) this.register(name, definition);
      else this.steps = definition.steps;
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }

  /** Whether this version of a tour was finished. */
  isCompleted(name = this.tour): boolean {
    const definition = this.registry[name] ?? this.tours?.[name];
    return this.saved.done[name] === (definition?.version ?? this.version);
  }

  /** Forgets saved progress. */
  reset(): void {
    this.memory = emptyMemory();
    this.store(null);
    this.shown = 0;
    this.fired = {};
    this.requestUpdate();
  }

  getState(): WarTourState {
    return {
      open: this.opened,
      paused: this.paused,
      tour: this.tour,
      index: this.index,
      step: this.current?.id ?? '',
      count: this.visibleSteps.length,
      completed: Object.keys(this.saved.done),
    };
  }

  /** Why a tour would not start now; empty when it would. */
  blockedReason(name = this.tour, cause: WarTourCause = 'auto'): string {
    const definition = this.registry[name] ?? this.tours?.[name];
    if (name && !definition) return `unknown tour "${name}"`;
    const target = definition ?? this.definition;
    const audience = this.allowed(target.audience);
    if (audience) return audience;
    const date = this.allowed({ from: target.from, until: target.until });
    if (date) return date;
    const missing = target.requires?.find((other) => !this.isCompleted(other));
    if (missing) return `finish "${missing}" first`;
    if (this.preview || cause === 'api' || cause === 'button') return '';
    if (this.saved.hidden.includes(name)) return 'hidden by the user';
    if (this.isCompleted(name)) return 'already completed';
    if (target.maxViews && (this.saved.views[name] ?? 0) >= target.maxViews)
      return `shown ${target.maxViews} times already`;
    if (this.cap && this.shown >= this.cap) return 'session limit reached';
    return this.busy();
  }

  private busy(): string {
    const guards = this.startGuards ?? [];
    const doc = this.ownerDocument;
    if (guards.includes('modal') && doc.querySelector('dialog[open]'))
      return 'a dialog is open';
    if (
      guards.includes('typing') &&
      doc.activeElement?.matches('input, textarea, [contenteditable]')
    )
      return 'the user is typing';
    if (
      guards.includes('dirty') &&
      [...doc.querySelectorAll<HTMLInputElement>('form input')].some(
        (input) => input.value !== input.defaultValue,
      )
    )
      return 'a form has unsaved changes';
    return '';
  }

  // ---- running -------------------------------------------------------------

  /** Starts a tour, optionally by name. */
  start(name = this.tour, cause: WarTourCause = 'api'): boolean {
    const reason = this.blockedReason(name, cause);
    if (reason) {
      this.send('interaction', { action: 'blocked', reason, tour: name });
      return false;
    }
    if (!this.send('before-start', { tour: name, cause }, true)) return false;
    this.tour = name;
    const first = this.visibleSteps[0];
    if (first === undefined) {
      this.opened = true;
      this.requestUpdate();
      return false;
    }
    this.opener = this.ownerDocument.activeElement;
    this.opened = true;
    this.active = true;
    this.paused = false;
    this.prompt = null;
    this.panel = null;
    this.celebration = '';
    this.asking = false;
    this.trail = [];
    this.visited.clear();
    this.answers = {};
    this.shown++;
    this.saved.views[name] = (this.saved.views[name] ?? 0) + 1;
    const resume = this.saved.resume;
    const from =
      !this.preview && resume?.tour === name && cause !== 'button'
        ? resume.index
        : first;
    this.save();
    this.count('start');
    this.send('tour-start', { tour: name, cause });
    if (this.sandbox)
      this.send('sandbox', { active: true, data: this.sandbox });
    void this.show(this.allSteps[from] ? from : first, cause);
    return true;
  }

  /** Starts the tour named in the address; unknown names are ignored. */
  startFromUrl(url = this.ownerDocument.defaultView?.location.href): boolean {
    try {
      const name = new URL(url ?? '', 'http://localhost').searchParams.get(
        this.urlParam,
      );
      return name ? this.start(name, 'url') : false;
    } catch {
      return false;
    }
  }

  /** Queues a tour; the highest priority runs first, within `cap`. */
  request(name: string): void {
    if (!this.queue.includes(name)) this.queue.push(name);
    const priority = (id: string) =>
      (this.registry[id] ?? this.tours?.[id])?.priority ?? 0;
    this.queue.sort((a, b) => priority(b) - priority(a));
    this.later('queue', () => this.drain(), 0);
  }

  /** Tours still waiting for their turn. */
  get queued(): readonly string[] {
    return [...this.queue];
  }

  private drain(): void {
    if (this.opened) return;
    const next = this.queue.shift();
    if (next && !this.start(next, 'trigger')) this.drain();
  }

  /** Reports a host event, which may start a tour. */
  notify(event: string): boolean {
    const trigger = this.triggers?.find((entry) => entry.event === event);
    if (!trigger) return false;
    const times = this.fired[event] ?? 0;
    if (trigger.max !== undefined && times >= trigger.max) return false;
    this.fired[event] = times + 1;
    return this.start(trigger.tour, 'trigger');
  }

  /** Starts by `auto-start`, waiting while the page is busy. */
  checkAutoStart(): boolean {
    if (this.busy()) {
      this.later('auto', () => this.checkAutoStart(), 500);
      return false;
    }
    return this.start(this.tour, 'auto');
  }

  private resolve(target: WarTourTarget | undefined): Element | null {
    if (!target) return null;
    try {
      if (typeof target === 'function') return target();
      if (typeof target === 'string')
        return this.ownerDocument.querySelector(target);
      return target.isConnected ? target : null;
    } catch (error) {
      this.fail(error);
      return null;
    }
  }

  /** Elements highlighted by the current step. */
  get targetElements(): Element[] {
    const step = this.current;
    return [step?.target, ...(step?.targets ?? [])].flatMap((target) => {
      const found = this.resolve(target);
      return found ? [found] : [];
    });
  }

  private async ready(step: WarTourStep, run: number): Promise<boolean> {
    if (!step.waitFor) return true;
    this.waiting = true;
    this.requestUpdate();
    const limit = step.timeout ?? 5000;
    let ok = false;
    try {
      if (typeof step.waitFor === 'string') {
        const until = Date.now() + limit;
        while (!this.exists(step.waitFor) && Date.now() < until) {
          if (run !== this.run) return false;
          await new Promise((done) => setTimeout(done, 50));
        }
        ok = this.exists(step.waitFor);
      } else {
        ok = await Promise.race([
          step.waitFor().then(() => true),
          new Promise<boolean>((done) =>
            this.later('wait', () => done(false), limit),
          ),
        ]);
      }
    } catch (error) {
      this.fail(error);
    }
    this.cancelLater('wait');
    this.waiting = false;
    return ok;
  }

  private async show(index: number, cause: WarTourCause): Promise<void> {
    const step = this.allSteps[index];
    if (!step) return;
    const run = ++this.run;
    const waits: Promise<unknown>[] = [];
    const detail = {
      tour: this.tour,
      index,
      id: step.id ?? '',
      cause,
      wait: (promise: Promise<unknown>) => waits.push(promise),
    };
    if (!this.send('before-step', detail, true)) return;
    if (waits.length) {
      this.waiting = true;
      this.requestUpdate();
      await Promise.all(waits).catch((error) => this.fail(error));
      this.waiting = false;
    }
    if (step.route && step.route !== this.route) {
      this.saved.resume = { tour: this.tour, index };
      this.save();
      this.send('navigate', { route: step.route, tour: this.tour, index });
      if (step.route !== this.route) {
        this.opened = false;
        this.active = false;
        this.clearStep();
        return;
      }
    }
    this.index = index;
    this.clearStep();
    const ok = await this.ready(step, run);
    if (run !== this.run || !this.opened) return;
    if (!ok || (step.target && !this.resolve(step.target))) {
      const rule = step.onMissing ?? 'center';
      this.send('missing-target', { index, id: step.id ?? '', rule });
      if (rule === 'stop') {
        this.stop('error', cause);
        return;
      }
      if (rule === 'skip') {
        this.next(cause);
        return;
      }
    }
    this.visited.add(index);
    this.saved.resume = { tour: this.tour, index };
    this.save();
    this.remember(this.fill(step.title));
    this.count('step');
    this.send('step-change', {
      tour: this.tour,
      index,
      id: step.id ?? '',
      title: step.title ?? '',
      cause,
    });
    this.speak(`${this.fill(step.title)}. ${this.counter}`);
    this.requestUpdate();
    await this.updateComplete;
    if (run !== this.run) return;
    const first = this.targetElements[0];
    if (first && this.scrollIntoViewOnStep)
      first.scrollIntoView?.({
        block: 'center',
        inline: 'nearest',
        behavior: this.reduced ? 'auto' : 'smooth',
      });
    this.listen(step);
    this.position();
    this.follow();
    this.card?.focus({ preventScroll: true });
    if (this.autoAdvance) this.arm(step);
  }

  private get reduced(): boolean {
    if (this.motion !== 'auto') return this.motion === 'reduce';
    return Boolean(
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches,
    );
  }

  private arm(step: WarTourStep): void {
    this.later(
      'advance',
      () => {
        if (this.held) this.arm(step);
        else this.next('timer');
      },
      step.delay ?? this.delay,
    );
  }

  private listen(step: WarTourStep): void {
    const target = this.targetElements[0];
    if (!target) return;
    const on = (type: string, run: () => void) => {
      target.addEventListener(type, run);
      this.detach.push(() => target.removeEventListener(type, run));
    };
    if (step.advanceOn)
      on(step.advanceOn, () => this.later('on', () => this.next('action'), 0));
    if (step.advanceWhen && this.pattern !== 'form')
      for (const type of ['input', 'change'])
        on(type, () => {
          if (this.satisfied(step)) this.next('action');
        });
  }

  private satisfied(step: WarTourStep): boolean {
    const rule = step.advanceWhen;
    if (!rule) return true;
    const input = this.targetElements[0] as HTMLInputElement | undefined;
    const value = input?.value ?? '';
    if (rule.checked !== undefined) return input?.checked === rule.checked;
    if (rule.minLength !== undefined && value.length < rule.minLength)
      return false;
    if (rule.pattern) {
      try {
        return new RegExp(rule.pattern).test(value);
      } catch (error) {
        this.fail(error);
      }
    }
    return true;
  }

  private clearStep(): void {
    for (const dispose of this.detach.splice(0)) dispose();
    this.cancelLater('advance');
    this.cancelLater('follow');
    this.hint = '';
    this.confirming = false;
    this.boxes = [];
  }

  private answersValid(): boolean {
    for (const field of this.current?.form ?? [])
      if (field.required && !this.answers[field.name]) {
        this.hint = this.text('tourRequired', { name: field.label });
        return false;
      }
    return true;
  }

  /** Moves to a step by index or id; unknown values are ignored. */
  goTo(step: number | string, cause: WarTourCause = 'api'): boolean {
    const index =
      typeof step === 'number'
        ? step
        : this.allSteps.findIndex((entry) => entry.id === step);
    if (!this.opened || !this.visibleSteps.includes(index)) return false;
    this.trail.push(this.index);
    void this.show(index, cause);
    return true;
  }

  /** Goes forward, or finishes on the last step. */
  next(cause: WarTourCause = 'api'): boolean {
    const step = this.current;
    if (!this.opened || !step) return false;
    if (cause === 'button' || cause === 'keyboard') {
      if (!this.answersValid() || !this.satisfied(step)) {
        this.hint ||= step.hint || this.text('tourRetryHint');
        this.speak(this.hint, 'minimal');
        this.requestUpdate();
        return false;
      }
    }
    if (step.form)
      this.send('answer', {
        id: step.id ?? '',
        values: Object.fromEntries(
          step.form.map((field) => [
            field.name,
            this.answers[field.name] ?? '',
          ]),
        ),
      });
    const target = step.next
      ? this.allSteps.findIndex((entry) => entry.id === step.next)
      : (this.visibleSteps.find((index) => index > this.index) ?? -1);
    if (target < 0) {
      this.stop('finished', cause);
      return true;
    }
    return this.goTo(target, cause);
  }

  /** Goes back along the path that was taken. */
  previous(cause: WarTourCause = 'api'): boolean {
    if (!this.opened) return false;
    const index =
      this.trail.pop() ??
      [...this.visibleSteps].reverse().find((entry) => entry < this.index);
    if (index === undefined) return false;
    void this.show(index, cause);
    return true;
  }

  /** Ends the tour as skipped. */
  skip(cause: WarTourCause = 'api'): void {
    this.stop('skipped', cause);
  }

  /** Ends the tour. */
  stop(
    reason: 'finished' | 'skipped' | 'closed' | 'error' = 'closed',
    cause: WarTourCause = 'api',
  ): void {
    if (!this.opened) return;
    this.run++;
    const index = this.index;
    this.clearStep();
    this.opened = false;
    this.active = false;
    this.paused = false;
    this.waiting = false;
    if (reason === 'finished') {
      this.saved.done[this.tour] = this.definition.version ?? this.version;
      this.saved.resume = null;
      if (this.celebrate) this.celebration = this.text('tourWellDone');
      if (this.feedback) this.asking = true;
      for (const task of this.tasks)
        if (task.tour && task.tour === this.tour) this.complete(task.id);
    } else if (reason === 'skipped') this.saved.resume = null;
    this.save();
    this.count(reason);
    this.send('tour-end', { tour: this.tour, reason, cause, index });
    if (this.sandbox)
      this.send('sandbox', { active: false, data: this.sandbox });
    (this.opener as HTMLElement | null)?.focus?.();
    this.requestUpdate();
    this.later('queue', () => this.drain(), 0);
  }

  /** Collapses to a bubble; the step is kept. */
  pause(): void {
    if (!this.opened) return;
    this.paused = true;
    this.cancelLater('advance');
    this.cancelLater('follow');
    this.requestUpdate();
  }

  resume(): void {
    if (this.paused) {
      this.paused = false;
      void this.show(this.index, 'api');
    } else if (this.saved.resume) this.start(this.saved.resume.tour, 'trigger');
  }

  // ---- onboarding ----------------------------------------------------------

  /** Checklist tasks with their completion state. */
  get tasks(): WarTourTask[] {
    return (this.checklist ?? []).map((task) => ({
      ...task,
      done: task.done || this.saved.tasks.includes(task.id),
    }));
  }

  /** Marks a checklist task done. */
  complete(id: string): boolean {
    const task = this.tasks.find((entry) => entry.id === id);
    if (!task || task.done) return false;
    this.saved.tasks.push(id);
    this.save();
    const tasks = this.tasks;
    const done = tasks.filter((entry) => entry.done).length;
    if (this.celebrate) this.celebration = this.text('tourWellDone');
    this.send('checklist-change', { id, done, count: tasks.length });
    this.speak(this.text('tourTasks', { done, count: tasks.length }));
    this.requestUpdate();
    return true;
  }

  /** Chooses a role path, which sets the checklist and starts its tour. */
  choosePath(id: string): boolean {
    const path = this.paths?.find((entry) => entry.id === id);
    if (!path) return false;
    if (path.checklist) this.checklist = path.checklist;
    this.send('interaction', { action: 'path', id });
    return this.start(path.tour, 'button');
  }

  /** Tells the discovery prompt that a feature was used. */
  markUsed(feature: string): void {
    this.used.add(feature);
    if (this.discovery?.feature === feature && this.prompt === 'discovery') {
      this.prompt = null;
      this.requestUpdate();
    }
  }

  /** Unread product announcements. */
  get unread(): number {
    return (this.announcements ?? []).filter(
      (entry) => !this.saved.read.includes(entry.id),
    ).length;
  }

  private dismissPrompt(forever: boolean): void {
    const key =
      this.prompt === 'discovery' ? this.discovery!.feature : 'remind';
    if (forever) {
      this.saved.dismissed.push(key);
      this.save();
    } else if (this.prompt === 'discovery') this.armDiscovery();
    this.prompt = null;
    this.requestUpdate();
  }

  private armDiscovery(): void {
    const rule = this.discovery;
    if (!rule) return;
    this.later(
      'discovery',
      () => {
        if (
          this.used.has(rule.feature) ||
          this.saved.dismissed.includes(rule.feature)
        )
          return;
        this.prompt = 'discovery';
        this.requestUpdate();
      },
      rule.after,
    );
  }

  /** Shows the reminder when there is unfinished progress. */
  checkReminder(): boolean {
    if (
      !this.saved.resume ||
      this.opened ||
      this.saved.dismissed.includes('remind')
    )
      return false;
    this.prompt = 'remind';
    this.requestUpdate();
    return true;
  }

  // ---- layout --------------------------------------------------------------

  private get card(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.card') ?? null;
  }

  private get bounds(): WarTourBox {
    const view = this.ownerDocument.defaultView;
    const region = this.container
      ? this.ownerDocument.querySelector(this.container)
      : null;
    if (region) {
      const rect = region.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
      };
    }
    return {
      x: 0,
      y: 0,
      width: view?.innerWidth ?? 1024,
      height: view?.innerHeight ?? 768,
    };
  }

  /** Whether the card is shown as a bottom sheet. */
  get isSheet(): boolean {
    const width = this.ownerDocument.defaultView?.innerWidth ?? 1024;
    return this.mobileLayout === 'sheet' && width < this.mobileBreakpoint;
  }

  /** The highlighted boxes, the card side and the card box. */
  getGeometry(): {
    holes: WarTourBox[];
    side: WarTourPlacement;
    card: WarTourBox | null;
  } {
    const rect = this.card?.getBoundingClientRect();
    return {
      holes: this.boxes.map((box) => ({ ...box })),
      side: this.side,
      card: rect
        ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
        : null,
    };
  }

  /** Measures the targets again and moves the overlay and card. */
  position(): void {
    const card = this.card;
    const step = this.current;
    if (!card || !step || this.mode === 'inline') return;
    const bounds = this.bounds;
    const padding = step.padding ?? this.spotlightPadding;
    this.boxes = this.targetElements.map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.x - padding,
        y: rect.y - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      };
    });
    const shape = step.shape ?? this.shape;
    const holes = this.boxes
      .map((box) => holePath(box, shape, this.spotlightRadius, step.path))
      .join('');
    const outer = `M${bounds.x} ${bounds.y}h${bounds.width}v${bounds.height}h${-bounds.width}Z`;
    const dim = this.renderRoot.querySelector<SVGPathElement>('.dim');
    if (dim) {
      dim.setAttribute('d', outer + holes);
      dim.style.setProperty('d', `path("${outer + holes}")`);
    }
    this.renderRoot.querySelector('.ring')?.setAttribute('d', holes);
    const blockers = this.renderRoot.querySelectorAll<HTMLElement>('.blocker');
    blockers.forEach((blocker, i) => {
      const box = this.boxes[i];
      blocker.style.cssText = box
        ? `left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px`
        : 'display:none';
    });
    const size = {
      width: card.offsetWidth || 320,
      height: card.offsetHeight || 180,
    };
    const type = step.type ?? 'card';
    const first = this.boxes[0];
    const at =
      type === 'banner'
        ? { x: bounds.x + 8, y: bounds.y + 8, side: 'top' as const }
        : placeCard(
            first ?? bounds,
            size,
            bounds,
            !first || type === 'modal'
              ? 'center'
              : (step.placement ?? this.placement),
            {
              flip: this.flip,
              align: step.align,
              gap: this.arrow === 'line' ? 40 : 12,
              rtl: this.direction === 'rtl',
            },
          );
    this.side = at.side;
    card.style.left = `${at.x}px`;
    card.style.top = `${at.y}px`;
    card.dataset['side'] = at.side;
    this.pointArrow(first, { x: at.x, y: at.y, ...size }, at.side);
  }

  private pointArrow(
    target: WarTourBox | undefined,
    card: WarTourBox,
    side: WarTourPlacement,
  ): void {
    const arrow = this.renderRoot.querySelector<HTMLElement>('.arrow');
    const line = this.renderRoot.querySelector('.connector');
    const show = Boolean(target) && side !== 'center' && !this.isSheet;
    if (arrow) arrow.hidden = !show;
    line?.setAttribute('visibility', show ? 'visible' : 'hidden');
    if (!show || !target) return;
    const vertical = side === 'top' || side === 'bottom';
    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));
    const x = vertical
      ? clamp(
          target.x + target.width / 2,
          card.x + 12,
          card.x + card.width - 12,
        )
      : card.x > target.x
        ? card.x
        : card.x + card.width;
    const y = vertical
      ? card.y > target.y
        ? card.y
        : card.y + card.height
      : clamp(
          target.y + target.height / 2,
          card.y + 12,
          card.y + card.height - 12,
        );
    if (arrow) {
      arrow.style.left = `${x - 6}px`;
      arrow.style.top = `${y - 6}px`;
    }
    line?.setAttribute('x1', String(x));
    line?.setAttribute('y1', String(y));
    line?.setAttribute(
      'x2',
      String(clamp(x, target.x, target.x + target.width)),
    );
    line?.setAttribute(
      'y2',
      String(clamp(y, target.y, target.y + target.height)),
    );
  }

  /** Keeps the spotlight on a target that moves. */
  private follow(): void {
    this.later(
      'follow',
      () => {
        if (!this.opened || this.paused) return;
        this.position();
        this.follow();
      },
      250,
    );
  }

  // ---- events --------------------------------------------------------------

  protected override get defaultKeys(): Record<string, string> {
    const rtl = this.direction === 'rtl';
    return {
      [rtl ? 'ArrowLeft' : 'ArrowRight']: 'next',
      [rtl ? 'ArrowRight' : 'ArrowLeft']: 'previous',
      Enter: 'next',
      Home: 'first',
      End: 'last',
      Escape: 'close',
    };
  }

  private onKey = (event: KeyboardEvent): void => {
    const from = event.composedPath()[0] as HTMLElement;
    const action = this.keys[event.key];
    if (!action) return;
    if (
      action !== 'close' &&
      from.matches?.('input, select, textarea, button, a')
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    if (action === 'next') this.next('keyboard');
    else if (action === 'previous') this.previous('keyboard');
    else if (action === 'first') this.goTo(this.visibleSteps[0]!, 'keyboard');
    else if (action === 'last')
      this.goTo(this.visibleSteps.at(-1)!, 'keyboard');
    else if (action === 'close' && this.closeOnEsc)
      this.requestClose('keyboard');
  };

  private requestClose(cause: WarTourCause): void {
    if (this.confirmClose && !this.confirming) {
      this.confirming = true;
      this.requestUpdate();
    } else this.stop('closed', cause);
  }

  private onOverlay = (): void => {
    if (this.overlayClick === 'close') this.requestClose('overlay');
    else if (this.overlayClick === 'next') this.next('overlay');
  };

  private onDocumentKey = (event: KeyboardEvent): void => {
    if (
      event.key === 'Escape' &&
      this.opened &&
      this.mode === 'overlay' &&
      this.closeOnEsc
    )
      this.requestClose('keyboard');
  };

  private onMove = (): void => {
    if (this.opened && !this.paused) this.position();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    doc.addEventListener('keydown', this.onDocumentKey);
    view?.addEventListener('resize', this.onMove);
    doc.addEventListener('scroll', this.onMove, true);
    this.disposables.add(() => {
      doc.removeEventListener('keydown', this.onDocumentKey);
      view?.removeEventListener('resize', this.onMove);
      doc.removeEventListener('scroll', this.onMove, true);
      this.run++;
      this.clearStep();
    });
    // After the properties set by the page are in place.
    queueMicrotask(() => {
      if (!this.isConnected) return;
      if (this.autoStart) this.later('auto', () => this.checkAutoStart(), 100);
      if (this.remind) this.checkReminder();
      this.armDiscovery();
    });
  }

  /** Local facts for debugging; nothing is sent anywhere. */
  diagnostics(): {
    step: number;
    steps: number;
    renderMs: number;
    warnings: string[];
  } {
    return {
      step: this.getState().index,
      steps: this.steps.length,
      renderMs: Math.round(this.getDiagnostics().lastRenderMs * 10) / 10,
      warnings: this.validate(),
    };
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    // Set through the CSSOM, which a strict content policy allows.
    const surface = this.renderRoot.querySelector<HTMLElement>('.layer');
    surface?.style.setProperty('--_ms', `${this.duration}ms`);
    surface?.style.setProperty('--_ease', this.easing);
    const timer = this.renderRoot.querySelector<HTMLElement>('.timer');
    timer?.style.setProperty('--_timer', `${timer.dataset['ms']}ms`);
    if (changed.has('persistKey')) this.memory = null;
    if (changed.has('discovery') && this.isConnected) this.armDiscovery();
    // `open` set from markup or a binding starts the tour, and ends it.
    if (changed.has('opened')) {
      if (this.opened && !this.active) this.start(this.tour);
      else if (!this.opened && this.active) {
        this.opened = true;
        this.stop('closed');
      }
      if (this.opened !== this.reportedOpen) {
        this.reportedOpen = this.opened;
        this.send('open-change', { open: this.opened });
      }
    }
    const layer = this.renderRoot.querySelector<HTMLElement>('.layer');
    if (layer && !layer.matches(':popover-open')) {
      try {
        layer.showPopover?.();
      } catch {
        // Without a top layer the z-index still applies.
      }
    }
    if (layer) this.position();
  }

  // ---- rendering -----------------------------------------------------------

  private get counter(): string {
    const visible = this.visibleSteps;
    return this.text('tourCounter', {
      index: this.format(visible.indexOf(this.index) + 1),
      count: this.format(visible.length),
    });
  }

  asText(): string[] {
    return this.visibleSteps.map((index, position) => {
      const step = this.allSteps[index]!;
      const here = this.opened && index === this.index ? ' (current)' : '';
      return `${this.format(position + 1)}. ${this.fill(step.title)}. ${this.fill(step.text)}${here}`;
    });
  }

  private tokens(tokens: WarTourToken[]) {
    return tokens.map((token) => {
      const text = this.fill(token.text);
      if (token.kind === 'bold') return html`<strong>${text}</strong>`;
      if (token.kind === 'italic') return html`<em>${text}</em>`;
      if (token.kind === 'code') return html`<code>${text}</code>`;
      if (token.kind === 'link')
        return html`<a
          href=${token.href}
          target=${token.href.startsWith('#') ? '_self' : '_blank'}
          rel="noopener"
          >${text}</a
        >`;
      return text;
    });
  }

  private renderBody(step: WarTourStep): unknown {
    if (this.stepTemplate) {
      try {
        return this.stepTemplate(step, this.index);
      } catch (error) {
        this.fail(error);
        // Falls back to the default body below.
      }
    }
    const lines = step.markdown ? parseMarkdown(step.markdown) : [];
    const media = step.image ? safeHref(step.image) || step.image : '';
    const mac = /Mac|iP(hone|ad)/.test(
      this.ownerDocument.defaultView?.navigator.userAgent ?? '',
    );
    return html`${
      media && /^(https?:|data:image\/|\/|\.)/.test(media)
        ? html`<img src=${media} alt=${step.alt ?? ''} loading="lazy" />`
        : nothing
    }
    ${
      step.video && safeHref(step.video)
        ? html`<video
            src=${step.video}
            aria-label=${step.alt ?? ''}
            controls
            preload="none"
          ></video>`
        : nothing
    }
    ${step.text ? html`<p>${this.isolate(this.fill(step.text))}</p>` : nothing}
    ${lines
      .filter((line) => !line.list)
      .map((line) => html`<p>${this.tokens(line.tokens)}</p>`)}
    ${
      lines.some((line) => line.list) || step.list
        ? html`<ul>
            ${lines
              .filter((line) => line.list)
              .map((line) => html`<li>${this.tokens(line.tokens)}</li>`)}
            ${(step.list ?? []).map(
              (item) => html`<li>${this.fill(item)}</li>`,
            )}
          </ul>`
        : nothing
    }
    ${
      step.shortcut
        ? html`<p>
            ${keyCaps(step.shortcut, mac).map(
              (key) => html`<kbd>${key}</kbd> `,
            )}
          </p>`
        : nothing
    }
    ${step.slot ? html`<slot name=${step.slot}></slot>` : nothing}
    ${(step.form ?? []).map((field) => this.renderField(field))}`;
  }

  private renderField(field: NonNullable<WarTourStep['form']>[number]) {
    const change = (event: Event) => {
      const input = event.target as HTMLInputElement;
      this.answers[field.name] =
        input.type === 'checkbox' ? input.checked : input.value;
    };
    return html`<label
      >${field.label}
      ${
        field.type === 'select'
          ? html`<select name=${field.name} @change=${change}>
              <option value=""></option>
              ${(field.options ?? []).map(
                (option) => html`<option>${option}</option>`,
              )}
            </select>`
          : html`<input
              name=${field.name}
              type=${field.type ?? 'text'}
              ?required=${field.required}
              @input=${change}
            />`
      }</label
    >`;
  }

  private renderProgress(): unknown {
    const visible = this.visibleSteps;
    const position = visible.indexOf(this.index) + 1;
    if (this.progress === 'none') return nothing;
    if (this.progress === 'bar')
      return html`<progress
        max=${visible.length}
        value=${position}
        aria-label=${this.counter}
      ></progress>`;
    if (this.progress === 'dots' && visible.length <= this.maxDots)
      return html`<span class="dots" role="group" aria-label=${this.counter}>
        ${visible.map((index, i) => {
          const allowed =
            this.jumpable === 'all' ||
            (this.jumpable === 'visited' && this.visited.has(index));
          return html`<button
            type="button"
            class="dot"
            title=${this.fill(this.allSteps[index]!.title)}
            aria-label=${this.fill(this.allSteps[index]!.title)}
            aria-current=${index === this.index ? 'step' : 'false'}
            ?disabled=${!allowed && index !== this.index}
            @click=${() => this.goTo(index, 'button')}
          >
            ${this.format(i + 1)}
          </button>`;
        })}
      </span>`;
    return html`<span>${this.counter}</span>`;
  }

  private renderCard(step: WarTourStep): TemplateResult {
    const visible = this.visibleSteps;
    const last = !step.next && !step.branches && this.index === visible.at(-1);
    const type = step.type ?? 'card';
    const button = (
      text: string,
      run: () => void,
      primary = false,
      disabled = false,
    ) =>
      html`<button
        type="button"
        class=${primary ? 'primary' : ''}
        ?disabled=${disabled}
        @click=${run}
      >
        ${text}
      </button>`;
    return html`<div
      class="card ${this.mode === 'overlay' && this.isSheet ? 'sheet' : ''}"
      part="popover"
      role="dialog"
      aria-modal="false"
      aria-labelledby="title"
      aria-describedby="content"
      tabindex="-1"
      data-type=${type}
      data-testid="card"
      data-entrance=${step.entrance ?? this.entrance}
      @keydown=${this.onKey}
      @pointerenter=${() => this.hold(true)}
      @pointerleave=${() => this.hold(false)}
      @focusin=${() => this.hold(true)}
      @touchstart=${(event: TouchEvent) =>
        (this.touchX = event.touches[0]?.clientX ?? null)}
      @touchend=${(event: TouchEvent) => {
        const x = event.changedTouches[0]?.clientX;
        if (this.touchX === null || x === undefined) return;
        const moved = (x - this.touchX) * (this.direction === 'rtl' ? -1 : 1);
        this.touchX = null;
        if (moved < -50) this.next('swipe');
        else if (moved > 50) this.previous('swipe');
      }}
    >
      ${
        this.preview
          ? html`<div class="banner">
              ${this.text('tourPreview')} · ${step.id ?? this.index + 1}
            </div>`
          : nothing
      }
      ${
        this.sandbox
          ? html`<div class="banner">${this.text('tourSandbox')}</div>`
          : nothing
      }
      ${
        this.hideHeader
          ? html`<h2 id="title" class="sr-only">${this.fill(step.title)}</h2>`
          : html`<header>
              ${
                this.logo
                  ? html`<img
                      class="logo"
                      src=${this.logo}
                      alt=${this.logoAlt}
                    />`
                  : nothing
              }
              ${
                step.icon
                  ? html`<span aria-hidden="true">${step.icon}</span>`
                  : nothing
              }
              <h2 id="title">
                ${
                  step.section
                    ? html`<small>${step.section} · </small>`
                    : nothing
                }
                ${
                  this.showNumber
                    ? html`${this.format(visible.indexOf(this.index) + 1)}. `
                    : nothing
                }
                ${this.isolate(this.fill(step.title))}
              </h2>
              <slot name="header"></slot>
              ${
                this.pausable
                  ? html`<button
                      type="button"
                      aria-label=${this.text('tourPause')}
                      @click=${() => this.pause()}
                    >
                      –
                    </button>`
                  : nothing
              }
              ${
                this.hideClose
                  ? nothing
                  : html`<button
                      type="button"
                      aria-label=${this.text('tourClose')}
                      @click=${() => this.requestClose('button')}
                    >
                      ×
                    </button>`
              }
            </header>`
      }
      <div id="content" class="panel" part="content">
        ${
          this.waiting
            ? html`<p role="status">${this.text('tourWaiting')}</p>`
            : this.renderBody(step)
        }
      </div>
      ${this.hint ? html`<p role="alert">${this.hint}</p>` : nothing}
      ${
        this.autoAdvance
          ? html`<div
              class="timer"
              ?data-held=${this.held}
              data-ms=${step.delay ?? this.delay}
            ></div>`
          : nothing
      }
      ${
        this.confirming
          ? html`<div class="row" role="alert">
              <span>${this.text('tourConfirmClose')}</span>
              ${button(this.text('tourLeave'), () =>
                this.stop('closed', 'button'),
              )}
              ${button(this.text('tourStay'), () => {
                this.confirming = false;
                this.requestUpdate();
              })}
            </div>`
          : nothing
      }
      <footer part="controls">
        ${this.renderProgress()}
        <span class="grow"></span>
        ${(step.actions ?? []).map((action) =>
          button(action.label, () => {
            this.send('action', { id: action.id, step: step.id ?? '' });
          }),
        )}
        ${(step.branches ?? []).map((branch) =>
          button(branch.label, () => this.goTo(branch.next, 'button'), true),
        )}
        ${button(
          this.prevLabel || this.text('tourBack'),
          () => this.previous('button'),
          false,
          !this.trail.length && this.index === visible[0],
        )}
        ${
          step.branches
            ? nothing
            : button(
                last
                  ? this.finishLabel || this.text('tourFinish')
                  : this.nextLabel || this.text('tourNext'),
                () => this.next('button'),
                true,
                this.waiting,
              )
        }
      </footer>
      ${
        this.skippable && !last
          ? html`<div class="row">
              ${button(this.text('tourSkip'), () => this.skip('button'))}
            </div>`
          : nothing
      }
      ${
        this.dontShowAgain
          ? html`<label
              ><input
                type="checkbox"
                .checked=${this.saved.hidden.includes(this.tour)}
                @change=${(event: Event) => {
                  const on = (event.target as HTMLInputElement).checked;
                  this.saved.hidden = this.saved.hidden.filter(
                    (name) => name !== this.tour,
                  );
                  if (on) this.saved.hidden.push(this.tour);
                  this.save();
                }}
              />
              ${this.text('tourHide')}</label
            >`
          : nothing
      }
      ${
        step.link && safeHref(step.link.href)
          ? html`<a href=${step.link.href} target="_blank" rel="noopener"
              >${step.link.label}</a
            >`
          : nothing
      }
      ${step.footer ? html`<small>${this.fill(step.footer)}</small>` : nothing}
      <slot name="footer"></slot>
      <slot name="tooltip"></slot>
    </div>`;
  }

  private hold(value: boolean): void {
    if (!this.autoAdvance || this.held === value) return;
    this.held = value;
    this.requestUpdate();
  }

  private renderTour(): unknown {
    if (!this.opened) return nothing;
    const step = this.current;
    const status = this.renderStatus(!step || !this.visibleSteps.length);
    if (status) return html`<div class="card">${status}</div>`;
    if (this.paused)
      return html`<button
        type="button"
        class="panel"
        @click=${() => this.resume()}
      >
        <span
          >${this.text('tourResume')}
          <span class="badge">${this.counter}</span></span
        >
      </button>`;
    if (this.mode === 'inline') return this.renderCard(step!);
    const count = 1 + (step!.targets?.length ?? 0);
    return html`<div
      class="layer ${this.animation && !this.reduced ? 'animate' : ''}"
      popover="manual"
    >
      <svg part="overlay" aria-hidden="true">
        ${
          this.overlay
            ? svg`<path class="dim" fill-rule="evenodd" @click=${this.onOverlay}></path>`
            : nothing
        }
        ${svg`<path part="spotlight" class="ring ${step!.pulse || this.pulse ? 'pulse' : ''}"></path>`}
        ${
          this.arrow === 'line' ? svg`<line class="connector"></line>` : nothing
        }
      </svg>
      ${
        step!.interactive
          ? nothing
          : Array.from(
              { length: count },
              () => html`<div class="blocker" @click=${this.onOverlay}></div>`,
            )
      }
      ${this.renderCard(step!)}
      ${
        this.arrow === 'arrow'
          ? html`<div class="arrow" part="arrow" hidden></div>`
          : nothing
      }
    </div>`;
  }

  private renderPanels(): unknown {
    const tasks = this.tasks;
    const done = tasks.filter((task) => task.done).length;
    const tours = Object.entries({ ...this.tours, ...this.registry }).filter(
      ([, definition]) =>
        (!definition.page || definition.page === this.page) &&
        !this.allowed(definition.audience),
    );
    const click = (text: unknown, run: () => unknown) =>
      html`<button
        type="button"
        @click=${() => {
          run();
          this.requestUpdate();
        }}
      >
        ${text}
      </button>`;
    return html`${
      tasks.length
        ? html`<div class="panel" part="checklist">
            <progress max=${tasks.length} value=${done}></progress>
            <span
              >${this.text('tourTasks', { done, count: tasks.length })}</span
            >
            <ul>
              ${tasks.map(
                (task) =>
                  html`<li>
                    <span aria-hidden="true">${task.done ? '✓' : '○'}</span>
                    ${
                      task.tour
                        ? click(task.label, () =>
                            this.start(task.tour, 'button'),
                          )
                        : task.href && safeHref(task.href)
                          ? html`<a href=${task.href}>${task.label}</a>`
                          : task.label
                    }
                    ${
                      task.done
                        ? html`<small>${this.text('tourDone')}</small>`
                        : nothing
                    }
                  </li>`,
              )}
            </ul>
          </div>`
        : nothing
    }
    ${
      this.paths && !this.opened
        ? html`<div
            class="row"
            role="group"
            aria-label=${this.text('tourChoosePath')}
          >
            <span>${this.text('tourChoosePath')}</span>
            ${this.paths.map((path) =>
              click(path.label, () => this.choosePath(path.id)),
            )}
          </div>`
        : nothing
    }
    ${
      this.launcher || this.announcements
        ? html`<div class="row">
            ${
              this.launcher
                ? click(
                    this.text('tourHelp'),
                    () =>
                      (this.panel =
                        this.panel === 'launcher' ? null : 'launcher'),
                  )
                : nothing
            }
            ${
              this.announcements
                ? click(
                    html`${this.text('tourNews')}
                    ${
                      this.unread
                        ? html`<span class="badge"
                            >${this.format(this.unread)}</span
                          >`
                        : nothing
                    }`,
                    () => {
                      this.panel = this.panel === 'news' ? null : 'news';
                      this.saved.read = this.announcements!.map(
                        (entry) => entry.id,
                      );
                      this.save();
                    },
                  )
                : nothing
            }
          </div>`
        : nothing
    }
    ${
      this.panel === 'launcher'
        ? html`<ul class="panel">
            ${tours.map(
              ([name, definition]) =>
                html`<li>
                  ${click(definition.title ?? name, () =>
                    this.start(name, 'button'),
                  )}
                  ${
                    this.isCompleted(name)
                      ? html`<small>✓ ${this.text('tourDone')}</small>`
                      : nothing
                  }
                </li>`,
            )}
          </ul>`
        : nothing
    }
    ${
      this.panel === 'news'
        ? html`<ul class="panel">
            ${(this.announcements ?? []).map(
              (entry) =>
                html`<li>
                  <strong>${entry.title}</strong>
                  ${
                    entry.date
                      ? html`<small
                          >${this.format(new Date(entry.date))}</small
                        >`
                      : nothing
                  }
                  <p>${entry.text}</p>
                  ${
                    entry.tour
                      ? click(this.text('tourTry'), () =>
                          this.start(entry.tour, 'button'),
                        )
                      : nothing
                  }
                </li>`,
            )}
          </ul>`
        : nothing
    }
    ${
      this.prompt
        ? html`<div class="banner row" role="status">
            <span
              >${
                this.prompt === 'remind'
                  ? this.text('tourRemind')
                  : this.discovery!.title
              }</span
            >
            ${
              this.prompt === 'remind'
                ? click(this.text('tourResume'), () => this.resume())
                : this.discovery!.tour
                  ? click(this.text('tourTry'), () =>
                      this.start(this.discovery!.tour, 'button'),
                    )
                  : nothing
            }
            ${click(this.text('tourSnooze'), () => this.dismissPrompt(false))}
            ${click(this.text('tourStopReminding'), () =>
              this.dismissPrompt(true),
            )}
          </div>`
        : nothing
    }
    ${
      this.celebration
        ? html`<div class="celebrate" role="status">★ ${this.celebration}</div>`
        : nothing
    }
    ${
      this.asking
        ? html`<div class="row" role="group" aria-label=${this.feedback}>
            <span>${this.feedback}</span>
            ${['yes', 'no'].map((answer) =>
              click(this.text(answer === 'yes' ? 'tourYes' : 'tourNo'), () => {
                this.asking = false;
                this.send('feedback', { tour: this.tour, answer });
              }),
            )}
          </div>`
        : nothing
    }`;
  }

  protected override render() {
    return this.kit(
      html`<div
        data-state=${this.paused ? 'paused' : this.opened ? 'open' : 'closed'}
        role="group"
        aria-label=${this.label || this.text('tourLabel')}
      >
        ${this.renderPanels()} ${this.renderTour()} ${this.renderExtras()}
      </div>`,
    );
  }
}

defineWarElement('tour', WarTour);

declare global {
  interface HTMLElementTagNameMap {
    'war-tour': WarTour;
  }
}
