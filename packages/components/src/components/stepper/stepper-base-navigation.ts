import type { WarStepperCause, Item } from './stepper-types.js';
import { isStepperServerSide, STEPPER_FIELDS } from './stepper-shared.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseValidation } from './stepper-base-validation.js';

/** Going to a step, arriving and moving focus in the stepper. */
export abstract class WarStepperBaseNavigation extends WarStepperBaseValidation {
  /** Moves to a step by index or id, running guards and validation. */
  async goTo(
    target: number | string,
    cause: WarStepperCause = 'api',
    force = false,
    adjacent = false,
  ): Promise<boolean> {
    const host = getStepperHost(this);
    if (!isStepperServerSide()) host.interactionVersion++;
    const to = host.indexOf(target);
    const next = host.items[to];
    if (!next) {
      this.send('error', {
        code: 'unknown-step',
        message: `No step ${String(target)}`,
      });
      return false;
    }
    if (to === this.activeStep && !host.done) return false;
    // The following step is always reachable by finishing this one.
    if (!force && !adjacent && !this.canGoTo(to)) return false;
    const from = this.activeStep;
    const current = host.current;
    const token = ++host.token;
    const detail = {
      from,
      to,
      previous: current?.id ?? '',
      step: next.id,
      cause,
    };
    if (!this.send('before-step-change', detail, true)) return false;
    if (!force && current) {
      const early = await this.runStepGuards(next, current, token, detail);
      if (early !== undefined) return early;
    }
    return this.commitStep(next, current, detail);
  }
  /** Runs validation and guards; a boolean ends the move, undefined lets it go on. */
  private async runStepGuards(
    next: Item,
    current: Item,
    token: number,
    detail: { from: number; to: number; cause: WarStepperCause },
  ): Promise<boolean | undefined> {
    const host = getStepperHost(this);
    const { from, to, cause } = detail;
    const forward = to > from;
    if (
      forward &&
      this.validationMode !== 'none' &&
      this.validateOn !== 'submit'
    ) {
      const result = await this.validate(from);
      if (token !== host.token) return false;
      if (this.validationMode === 'block') {
        if (!result.ok) return this.stay();
        if (result.warnings.length && !host.acknowledged.has(current.id))
          return this.stay();
      }
    }
    const leave = await host.guard(current.beforeLeave, from, to);
    if (token !== host.token) return false;
    if (leave !== true)
      return typeof leave === 'string'
        ? this.goTo(leave, cause, true)
        : this.stay();
    if (forward && this.guardPolicy === 'each')
      for (let i = from + 1; i < to; i++) {
        const result = await this.validate(i);
        if (token !== host.token) return false;
        if (!result.ok) return this.goTo(i, cause, true);
      }
    const enter = await host.guard(next.beforeEnter, to, to);
    if (token !== host.token) return false;
    if (enter !== true)
      return typeof enter === 'string'
        ? this.goTo(enter, cause, true)
        : this.stay();
    return undefined;
  }
  /** Applies the move once every guard allowed it. */
  private commitStep(
    next: Item,
    current: Item | undefined,
    detail: { from: number; to: number; cause: WarStepperCause },
  ): boolean {
    const host = getStepperHost(this);
    const { to, cause } = detail;
    const forward = to > detail.from;
    host.busy = false;
    if (this.controlled && cause !== 'api') {
      this.send('step-change', { ...detail, requested: true });
      this.requestUpdate();
      return false;
    }
    if (forward && current && !host.skippedIds.has(current.id))
      host.setCompleted(current.id, true);
    if (cause !== 'back' && current) host.trail.push(current.id);
    host.done = false;
    host.moving = forward ? 'forward' : 'back';
    host.applied = next.id;
    this.activeStep = to;
    host.hydrateRegion(next.id);
    this.arrive(next, detail, cause);
    return true;
  }
  private stay(): false {
    const host = getStepperHost(this);
    host.busy = false;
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
    const host = getStepperHost(this);
    host.visitedIds.add(next.id);
    host.skippedIds.delete(next.id);
    this.count('navigate');
    this.remember(next.label ?? next.id);
    this.send('step-change', detail);
    this.speak(
      this.text('stepperAnnounce', {
        index: this.format(this.activeStep + 1),
        count: this.format(host.items.length),
        name: host.name(this.activeStep),
      }),
    );
    if (cause !== 'url') host.writeUrl(this.historyMode);
    if (this.titleSync)
      this.ownerDocument.title = `${host.name(this.activeStep)} (${this.activeStep + 1}/${host.items.length})`;
    void host.persist();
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
    if (isStepperServerSide()) return false;
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return Boolean(
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches,
    );
  }
  private focusAfterChange(id: string): void {
    const host = getStepperHost(this);
    if (this.focusTarget === 'panel')
      this.renderRoot
        .querySelector<HTMLElement>(`[data-panel="${id}"]`)
        ?.focus();
    else if (this.focusTarget === 'header')
      this.renderRoot
        .querySelector<HTMLElement>(`[data-header="${id}"]`)
        ?.focus();
    else if (this.focusTarget === 'field')
      host.panelElement(id)?.querySelector<HTMLElement>(STEPPER_FIELDS)?.focus();
  }
}
