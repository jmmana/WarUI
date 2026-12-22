import type { WarTourCause } from './tour-types.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseStepping } from './tour-base-stepping.js';

/** Next, previous, skip, stop, pause and resume of the tour. */
export abstract class WarTourBaseNavigation extends WarTourBaseStepping {
  /**
   * Goes forward, or finishes on the last step.
   * @exception sync-public-contract Synchronous element member; callers: features/card.ts, tour-base-keyboard.ts.
   */
  next(cause: WarTourCause = 'api'): boolean {
    const host = getTourHost(this);
    const step = this.current;
    if (!this.opened || !step) return false;
    if (cause === 'button' || cause === 'keyboard') {
      if (!host.answersValid() || !host.satisfied(step)) {
        host.hint ||= step.hint || this.text('tourRetryHint');
        this.speak(host.hint, 'minimal');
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
            host.answers[field.name] ?? '',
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
  /**
   * Goes back along the path that was taken.
   * @exception sync-public-contract Synchronous element member; callers: features/card.ts, tour-base-keyboard.ts.
   */
  previous(cause: WarTourCause = 'api'): boolean {
    const host = getTourHost(this);
    if (!this.opened) return false;
    const index =
      host.trail.pop() ??
      [...this.visibleSteps].reverse().find((entry) => entry < this.index);
    if (index === undefined) return false;
    void host.show(index, cause);
    return true;
  }
  /**
   * Ends the tour as skipped.
   * @exception sync-public-contract Synchronous element member; callers: features/card.ts, war-tour-flow.test.ts.
   */
  skip(cause: WarTourCause = 'api'): void {
    this.stop('skipped', cause);
  }
  /**
   * Ends the tour.
   * @exception sync-public-contract Synchronous element member; callers: features/card.ts, tour-base-keyboard.ts.
   */
  stop(
    reason: 'finished' | 'skipped' | 'closed' | 'error' = 'closed',
    cause: WarTourCause = 'api',
  ): void {
    const host = getTourHost(this);
    if (!this.opened) return;
    host.run++;
    const index = this.index;
    host.clearStep();
    this.opened = false;
    host.active = false;
    host.paused = false;
    host.waiting = false;
    if (reason === 'finished') {
      host.saved.done[this.tour] = host.definition.version ?? this.version;
      host.saved.resume = null;
      if (this.celebrate) host.celebration = this.text('tourWellDone');
      if (this.feedback) host.asking = true;
      for (const task of host.tasks)
        if (task.tour && task.tour === this.tour) host.complete(task.id);
    } else if (reason === 'skipped') host.saved.resume = null;
    host.save();
    this.count(reason);
    this.send('tour-end', { tour: this.tour, reason, cause, index });
    if (this.sandbox)
      this.send('sandbox', { active: false, data: this.sandbox });
    (host.opener as HTMLElement | null)?.focus?.();
    this.requestUpdate();
    this.later('queue', () => host.drain(), 0);
  }
  /**
   * Collapses to a bubble; the step is kept.
   * @exception sync-public-contract Synchronous element member; callers: features/card.ts, war-tour-flow.test.ts.
   */
  pause(): void {
    const host = getTourHost(this);
    if (!this.opened) return;
    host.paused = true;
    this.cancelLater('advance');
    this.cancelLater('follow');
    this.requestUpdate();
  }
  /**
   * @exception sync-public-contract Synchronous element member; callers: features/panels.ts, war-tour.ts.
   */
  resume(): void {
    const host = getTourHost(this);
    if (host.paused) {
      host.paused = false;
      void host.show(this.index, 'api');
    } else if (host.saved.resume) this.start(host.saved.resume.tour, 'trigger');
  }
}
