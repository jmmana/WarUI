import type { WarTourCause } from './tour-types.js';
import type { WarTourTarget } from './tour-model.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseCatalog } from './tour-base-catalog.js';

/** Starting tours, queueing requests and resolving targets of the tour. */
export abstract class WarTourBaseStarting extends WarTourBaseCatalog {
  // ---- running -------------------------------------------------------------

  /**
   * Starts a tour, optionally by name.
   * @exception sync-public-contract Synchronous element member; callers: features/panels.ts, tour-base-checklist.ts.
   */
  start(name = this.tour, cause: WarTourCause = 'api'): boolean {
    const host = getTourHost(this);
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
    host.opener = this.ownerDocument.activeElement;
    this.opened = true;
    host.active = true;
    host.paused = false;
    host.prompt = null;
    host.panel = null;
    host.celebration = '';
    host.asking = false;
    host.trail = [];
    host.visited.clear();
    host.answers = {};
    host.shown++;
    host.saved.views[name] = (host.saved.views[name] ?? 0) + 1;
    const resume = host.saved.resume;
    const from =
      !this.preview && resume?.tour === name && cause !== 'button'
        ? resume.index
        : first;
    host.save();
    this.count('start');
    this.send('tour-start', { tour: name, cause });
    if (this.sandbox)
      this.send('sandbox', { active: true, data: this.sandbox });
    void host.show(this.allSteps[from] ? from : first, cause);
    return true;
  }
  /**
   * Starts the tour named in the address; unknown names are ignored.
   * @exception sync-public-contract Synchronous element member; callers: war-tour-catalog.test.ts.
   */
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
  /**
   * Queues a tour; the highest priority runs first, within `cap`.
   * @exception sync-public-contract Synchronous element member; callers: war-tour-catalog.test.ts.
   */
  request(name: string): void {
    const host = getTourHost(this);
    if (!host.queue.includes(name)) host.queue.push(name);
    const priority = (id: string) =>
      (host.registry[id] ?? this.tours?.[id])?.priority ?? 0;
    host.queue.sort((a, b) => priority(b) - priority(a));
    this.later('queue', () => this.drain(), 0);
  }
  /**
   * Tours still waiting for their turn.
   * @exception sync-public-contract Synchronous element member; callers: war-tour-catalog.test.ts.
   */
  get queued(): readonly string[] {
    const host = getTourHost(this);
    return [...host.queue];
  }
  private drain(): void {
    const host = getTourHost(this);
    if (this.opened) return;
    const next = host.queue.shift();
    if (next && !this.start(next, 'trigger')) this.drain();
  }
  /**
   * Reports a host event, which may start a tour.
   * @exception sync-public-contract Synchronous element member; callers: war-tour-targets.test.ts.
   */
  notify(event: string): boolean {
    const host = getTourHost(this);
    const trigger = this.triggers?.find((entry) => entry.event === event);
    if (!trigger) return false;
    const times = host.fired[event] ?? 0;
    if (trigger.max !== undefined && times >= trigger.max) return false;
    host.fired[event] = times + 1;
    return this.start(trigger.tour, 'trigger');
  }
  /**
   * Starts by `auto-start`, waiting while the page is busy.
   * @exception sync-public-contract Synchronous element member; callers: war-tour.ts, war-tour-targets.test.ts.
   */
  checkAutoStart(): boolean {
    const host = getTourHost(this);
    if (host.busy()) {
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
  /**
   * Elements highlighted by the current step.
   * @exception sync-public-contract Synchronous element member; callers: features/card-geometry.ts, tour-base-stepping.ts.
   */
  get targetElements(): Element[] {
    const step = this.current;
    return [step?.target, ...(step?.targets ?? [])].flatMap((target) => {
      const found = this.resolve(target);
      return found ? [found] : [];
    });
  }
}
