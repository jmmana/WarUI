import { html, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { serverUrlRouter, type WarStepperSnapshot } from './stepper-model.js';
import { stepperStyles } from './stepper-styles.js';
import { en as stepperMessages } from '@warlockcode/warui-core/i18n/messages/stepper';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { type WarStepperCause, type WarStepperVariant, type WarStepperStatusDef, type WarStepperProblem, type WarStepperState } from './stepper-types.js';
import { WarStepperBaseLifecycle } from './stepper-base-lifecycle.js';
import { getStepperHost } from './stepper-host.js';

registerMessages('stepper', 'en', stepperMessages);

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
export class WarStepper extends WarStepperBaseLifecycle {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    mobile: {
      props: { variant: 'default', mobileBelow: 0 },
      load: () => import('./features/mobile.js'),
    },
  });

  static readonly suffix = 'stepper';

  static override styles = [WarKitElement.styles as never, stepperStyles];
  /** True once client behaviour has attached. Never true during SSR. */
  get hydrated(): boolean {
    const host = getStepperHost(this);
    return host.ready;
  }

  constructor() {
    super();
  }

  /** The own locale, else the global default, else the inherited one. */
  override get language(): string {
    return this.locale || WarUIConfig.get().locale || super.language;
  }

  // --------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    const host = getStepperHost(this);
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
    const input = (event: Event) => host.onInput(event);
    this.addEventListener('input', input);
    this.addEventListener('change', input);
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.disposables.add(() => {
      view?.removeEventListener('beforeunload', unload);
      view?.removeEventListener('storage', storage);
      this.removeEventListener('input', input);
      this.removeEventListener('change', input);
      mutations.disconnect();
      host.routed?.();
      host.routed = undefined;
    });
  }

  protected override willUpdate(changed: PropertyValues = new Map()): void {
    const host = getStepperHost(this);
    super.willUpdate();
    host.collect();
    if (
      !this.hasUpdated &&
      (this.initialActiveStep !== null || this.initialIndex !== 0)
    )
      this.activeStep = this.initialActiveStep ?? this.initialIndex;
    if (this.serverUrl && !host.serverApplied && host.items.length) {
      host.serverApplied = true;
      const slug = serverUrlRouter(
        this.serverUrl,
        this.urlSync && this.urlSync !== 'none' ? this.urlSync : 'path',
        this.urlParam,
      ).read();
      const index = slug ? host.indexOf(slug) : -1;
      if (index >= 0 && this.canGoTo(index)) this.activeStep = index;
    }
    if (host.keep) {
      host.keep = false;
      const index = host.indexOf(host.applied);
      if (index >= 0) this.activeStep = index;
    }
    if (!host.ready && host.items.length && this.defaultStep) {
      const index = host.indexOf(this.defaultStep);
      if (index >= 0) this.activeStep = index;
    }
    if (host.items.length)
      this.activeStep = Math.min(
        Math.max(0, this.activeStep || 0),
        host.items.length - 1,
      );
    const item = host.current;
    if (item) {
      if (changed.has('activeStep') && item.id !== host.applied)
        host.moving = 'forward';
      host.applied = item.id;
      host.visitedIds.add(item.id);
    }
  }

  protected override updated(changed: PropertyValues): void {
    const host = getStepperHost(this);
    super.updated(changed);
    if (!host.ready && host.items.length) host.handleFirstUpdate();
    host.fillFields();
    host.placePanels();
    host.syncStatusState();
    if (this.debug && !host.warned && host.items.length)
      host.emitAuditProblems();
  }

  protected override render(): TemplateResult {
    const host = getStepperHost(this);
    const empty = !host.items.length;
    const status = this.error
      ? this.renderStatus(false)
      : this.loading || empty
        ? this.renderStatus(empty)
        : null;
    const body = status ?? host.renderStepper();
    return this.kit(
      html`${body}${host.renderNoJsFallback()}${this.renderExtras()}`,
    );
  }
}

defineWarElement('stepper', WarStepper);

declare global {
  interface HTMLElementTagNameMap {
    'war-stepper': WarStepper;
  }
}

export { type WarStepperCause, type WarStepperVariant, type WarStepperStatusDef, type WarStepperProblem, type WarStepperState } from './stepper-types.js';
