import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseRenderShell } from './stepper-base-render-shell.js';

/** First-update hydration, status attributes and audit reporting of the stepper. */
export abstract class WarStepperBaseLifecycle extends WarStepperBaseRenderShell {
  private handleFirstUpdate(): void {
    const host = getStepperHost(this);
    host.ready = true;
    this.send('hydrated', {});
    this.hydrateRegion(host.current!.id);
    this.applyHydration();
    void host.restoreSaved().then(() => {
      host.readUrl();
      // Gives the first history entry a step to come back to.
      if (this.isConnected && host.route && !host.route.read())
        host.writeUrl('replace');
    });
    host.routed = host.route?.subscribe?.(host.readUrl);
  }
  private applyHydration(): void {
    const host = getStepperHost(this);
    if (this.hydration === 'eager') host.hydrateAll();
    else if (this.hydrateOn === 'idle')
      this.later('hydrate-idle', () => host.hydrateAll(), 1);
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
  }
  private syncStatusState(): void {
    const host = getStepperHost(this);
    const statuses = host.items.map((_, i) => this.statusOf(i)).join();
    if (statuses !== host.lastStatuses) {
      if (host.lastStatuses)
        this.send('status-change', { statuses: statuses.split(',') });
      host.lastStatuses = statuses;
    }
    this.setAttribute('data-war-step', host.current?.id ?? '');
    this.setAttribute(
      'data-war-state',
      host.done ? 'done' : host.busy ? 'pending' : 'idle',
    );
  }
  private emitAuditProblems(): void {
    const host = getStepperHost(this);
    host.warned = true;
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
