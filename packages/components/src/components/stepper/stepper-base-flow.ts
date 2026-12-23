import type { WarStepperCause } from './stepper-types.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseNavigation } from './stepper-base-navigation.js';

/** Next, back, skip, finish and reset of the stepper. */
export abstract class WarStepperBaseFlow extends WarStepperBaseNavigation {
  /** Goes to the next step, or finishes on the last one. */
  async next(cause: WarStepperCause = 'next'): Promise<boolean> {
    const host = getStepperHost(this);
    let to = this.activeStep + 1;
    while (host.items[to]?.disabled) to++;
    return to < host.items.length
      ? this.goTo(to, cause, false, true)
      : this.finish();
  }
  /** Goes to the step visited before, else the previous one. */
  async back(): Promise<boolean> {
    const host = getStepperHost(this);
    let to = -1;
    while (host.trail.length && to < 0) {
      const index = host.indexOf(host.trail.pop()!);
      if (index >= 0 && index !== this.activeStep) to = index;
    }
    if (to < 0) {
      to = this.activeStep - 1;
      while (host.items[to]?.disabled) to--;
    }
    return to >= 0 ? this.goTo(to, 'back') : false;
  }
  /** Leaves an optional step without completing it. */
  skip(): Promise<boolean> {
    const host = getStepperHost(this);
    const item = host.current;
    if (!item?.optional || this.activeStep >= host.items.length - 1)
      return Promise.resolve(false);
    host.skippedIds.add(item.id);
    host.completedIds.delete(item.id);
    host.results.delete(item.id);
    this.send('skip', { step: item.id });
    const to = this.activeStep + 1;
    host.trail.push(item.id);
    host.applied = host.items[to]!.id;
    host.moving = 'forward';
    this.activeStep = to;
    host.hydrateRegion(host.items[to]!.id);
    host.arrive(host.items[to]!, { to, step: host.items[to]!.id }, 'next');
    return Promise.resolve(true);
  }
  /** Validates, runs `beforeFinish` and completes the process. */
  async finish(): Promise<boolean> {
    const host = getStepperHost(this);
    const item = host.current;
    if (!item || host.done) return false;
    if (this.validationMode !== 'none') {
      if (this.validateOn === 'submit') {
        const failed = await this.validateAll();
        if (failed.length && this.validationMode === 'block') {
          await this.goTo(failed[0]!, 'api', true);
          return false;
        }
      } else if (!(await this.validate()).ok && this.validationMode === 'block')
        return host.stay();
    }
    const allowed = await host.guard(
      this.beforeFinish ?? undefined,
      this.activeStep,
      host.items.length,
    );
    if (allowed !== true) return host.stay();
    host.busy = false;
    this.setCompleted(item.id, true);
    host.done = true;
    host.dirtyIds.clear();
    this.send('complete', {
      values: host.data,
      completed: [...host.completedIds],
      skipped: [...host.skippedIds],
    });
    this.speak(this.text('stepperDone'), 'minimal');
    await host.persist();
    this.requestUpdate();
    return true;
  }
  reset(): void {
    const host = getStepperHost(this);
    host.token++;
    host.busy = false;
    host.done = false;
    host.completedIds.clear();
    host.skippedIds.clear();
    host.visitedIds.clear();
    host.dirtyIds.clear();
    host.results.clear();
    host.acknowledged.clear();
    host.trail = [];
    host.data = {};
    host.applied = '';
    this.activeStep = Math.max(0, host.indexOf(this.defaultStep || 0));
    void host.clearSaved();
    this.requestUpdate();
  }
  setCompleted(id: string, completed: boolean): void {
    const host = getStepperHost(this);
    if (completed) host.completedIds.add(id);
    else host.completedIds.delete(id);
    this.requestUpdate();
  }
}
