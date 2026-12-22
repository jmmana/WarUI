import type { WarTourStep } from './tour-model.js';
import type { WarTourCause } from './tour-types.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseStarting } from './tour-base-starting.js';

/** Showing a step, arming its completion and moving to a given step. */
export abstract class WarTourBaseStepping extends WarTourBaseStarting {
  private async ready(step: WarTourStep, run: number): Promise<boolean> {
    const host = getTourHost(this);
    if (!step.waitFor) return true;
    host.waiting = true;
    this.requestUpdate();
    const limit = step.timeout ?? 5000;
    let ok = false;
    try {
      if (typeof step.waitFor === 'string') {
        const until = Date.now() + limit;
        while (!host.exists(step.waitFor) && Date.now() < until) {
          if (run !== host.run) return false;
          await new Promise((done) => setTimeout(done, 50));
        }
        ok = host.exists(step.waitFor);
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
    host.waiting = false;
    return ok;
  }
  private async show(index: number, cause: WarTourCause): Promise<void> {
    const host = getTourHost(this);
    const step = this.allSteps[index];
    if (!step) return;
    const run = ++host.run;
    if (!(await this.waitBeforeStep(step, index, cause))) return;
    if (!this.routeToStep(step, index)) return;
    this.index = index;
    this.clearStep();
    const ok = await this.ready(step, run);
    if (run !== host.run || !this.opened) return;
    if (this.handleMissingTarget(step, index, cause, ok)) return;
    this.announceStep(step, index, cause);
    this.requestUpdate();
    await this.updateComplete;
    if (run !== host.run) return;
    this.focusStep(step);
  }
  private async waitBeforeStep(
    step: WarTourStep,
    index: number,
    cause: WarTourCause,
  ): Promise<boolean> {
    const host = getTourHost(this);
    const waits: Promise<unknown>[] = [];
    const detail = {
      tour: this.tour,
      index,
      id: step.id ?? '',
      cause,
      wait: (promise: Promise<unknown>) => waits.push(promise),
    };
    if (!this.send('before-step', detail, true)) return false;
    if (waits.length) {
      host.waiting = true;
      this.requestUpdate();
      await Promise.all(waits).catch((error) => this.fail(error));
      host.waiting = false;
    }
    return true;
  }
  private routeToStep(step: WarTourStep, index: number): boolean {
    const host = getTourHost(this);
    if (step.route && step.route !== this.route) {
      host.saved.resume = { tour: this.tour, index };
      host.save();
      this.send('navigate', { route: step.route, tour: this.tour, index });
      if (step.route !== this.route) {
        this.opened = false;
        host.active = false;
        this.clearStep();
        return false;
      }
    }
    return true;
  }
  private handleMissingTarget(
    step: WarTourStep,
    index: number,
    cause: WarTourCause,
    ok: boolean,
  ): boolean {
    const host = getTourHost(this);
    if (ok && !(step.target && !host.resolve(step.target))) return false;
    const rule = step.onMissing ?? 'center';
    this.send('missing-target', { index, id: step.id ?? '', rule });
    if (rule === 'stop') {
      host.stop('error', cause);
      return true;
    }
    if (rule === 'skip') {
      host.next(cause);
      return true;
    }
    return false;
  }
  private announceStep(
    step: WarTourStep,
    index: number,
    cause: WarTourCause,
  ): void {
    const host = getTourHost(this);
    host.visited.add(index);
    host.saved.resume = { tour: this.tour, index };
    host.save();
    this.remember(host.fill(step.title));
    this.count('step');
    this.send('step-change', {
      tour: this.tour,
      index,
      id: step.id ?? '',
      title: step.title ?? '',
      cause,
    });
    this.speak(`${host.fill(step.title)}. ${host.counter}`);
  }
  private focusStep(step: WarTourStep): void {
    const host = getTourHost(this);
    const first = this.targetElements[0];
    if (first && this.scrollIntoViewOnStep)
      first.scrollIntoView?.({
        block: 'center',
        inline: 'nearest',
        behavior: this.reduced ? 'auto' : 'smooth',
      });
    this.listen(step);
    host.position();
    host.syncFollow();
    host.card?.focus({ preventScroll: true });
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
    const host = getTourHost(this);
    this.later(
      'advance',
      () => {
        if (host.held) this.arm(step);
        else host.next('timer');
      },
      step.delay ?? this.delay,
    );
  }
  private listen(step: WarTourStep): void {
    const host = getTourHost(this);
    const target = this.targetElements[0];
    if (!target) return;
    const on = (type: string, run: () => void) => {
      target.addEventListener(type, run);
      host.detach.push(() => target.removeEventListener(type, run));
    };
    if (step.advanceOn)
      on(step.advanceOn, () => this.later('on', () => host.next('action'), 0));
    if (step.advanceWhen && this.pattern !== 'form')
      for (const type of ['input', 'change'])
        on(type, () => {
          if (this.satisfied(step)) host.next('action');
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
  /** Cancels the listeners, timers and messages of the current step. */
  private clearStep(): void {
    const host = getTourHost(this);
    for (const dispose of host.detach.splice(0)) dispose();
    this.cancelLater('advance');
    this.cancelLater('follow');
    host.hint = '';
    host.confirming = false;
    host.boxes = [];
  }
  private answersValid(): boolean {
    const host = getTourHost(this);
    for (const field of this.current?.form ?? [])
      if (field.required && !host.answers[field.name]) {
        host.hint = this.text('tourRequired', { name: field.label });
        return false;
      }
    return true;
  }
  /**
   * Moves to a step by index or id; unknown values are ignored.
   * @exception sync-public-contract Synchronous element member; callers: tour-card-body.ts, features/card.ts.
   */
  goTo(step: number | string, cause: WarTourCause = 'api'): boolean {
    const host = getTourHost(this);
    const index =
      typeof step === 'number'
        ? step
        : this.allSteps.findIndex((entry) => entry.id === step);
    if (!this.opened || !this.visibleSteps.includes(index)) return false;
    host.trail.push(this.index);
    void this.show(index, cause);
    return true;
  }
}
