import { type WarStepperSnapshot, type WarStepperStorage, type WarStepperRouter, urlRouter } from './stepper-model.js';
import { isStepperServerSide } from './stepper-shared.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseSteps } from './stepper-base-steps.js';

/** Snapshots, saving, restoring and URL routing of the stepper. */
export abstract class WarStepperBasePersistence extends WarStepperBaseSteps {
  // ------------------------------------------------------- persistence

  getSnapshot(): WarStepperSnapshot {
    const host = getStepperHost(this);
    const values: Record<string, unknown> = {};
    for (const [id, value] of Object.entries(host.data)) {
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
      active: host.current?.id ?? '',
      completed: [...host.completedIds],
      visited: [...host.visitedIds],
      skipped: [...host.skippedIds],
      values,
    };
  }
  /** Applies a snapshot, migrating or ignoring an unusable one. */
  restore(snapshot: WarStepperSnapshot): boolean {
    const host = getStepperHost(this);
    let state: WarStepperSnapshot | null = snapshot;
    const now = this.clock ? this.clock() : Date.now();
    if (this.ttl && now - state.at > this.ttl) return false;
    if (state.version !== this.version)
      state = this.migrate ? this.migrate(state) : null;
    if (!state) return false;
    host.completedIds.clear();
    for (const id of state.completed) host.completedIds.add(id);
    host.visitedIds.clear();
    for (const id of state.visited) host.visitedIds.add(id);
    host.skippedIds.clear();
    for (const id of state.skipped) host.skippedIds.add(id);
    host.data = { ...state.values };
    const index = host.indexOf(state.active);
    if (index >= 0) {
      host.applied = state.active;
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
    const host = getStepperHost(this);
    if (!this.persistKey || !host.ready || host.offered || host.restoring)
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
    const host = getStepperHost(this);
    if (!this.persistKey || isStepperServerSide()) return;
    const interaction = host.interactionVersion;
    host.restoring = true;
    this.requestUpdate();
    try {
      const raw = await this.area?.get(this.persistKey);
      if (!raw || interaction !== host.interactionVersion || !this.isConnected)
        return;
      const snapshot = JSON.parse(raw) as WarStepperSnapshot;
      if (
        this.resume === 'ask' ||
        this.persistence?.restorePlaceholder === 'prompt'
      ) {
        host.offered = snapshot;
      } else {
        const url = this.route?.read();
        const urlIndex = url ? host.indexOf(url) : -1;
        const restored = this.restore(snapshot);
        if (urlIndex >= 0) this.activeStep = urlIndex;
        if (restored) {
          this.writeUrl('replace');
          this.send('persist-restore', { active: host.current?.id });
          this.speak(host.name(this.activeStep));
        }
      }
    } catch (error) {
      this.send('error', { code: 'storage', message: String(error) });
    } finally {
      host.restoring = false;
      this.requestUpdate();
    }
  }
  /** Answers the resume prompt. */
  answerResume(resume: boolean): void {
    const host = getStepperHost(this);
    const snapshot = host.offered;
    host.offered = null;
    if (resume && snapshot) {
      const url = this.route?.read();
      const urlIndex = url ? host.indexOf(url) : -1;
      this.restore(snapshot);
      if (urlIndex >= 0) this.activeStep = urlIndex;
      this.writeUrl('replace');
      this.send('persist-restore', { active: host.current?.id });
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
    const host = getStepperHost(this);
    const item = host.current;
    if (item) this.route?.write(item.slug ?? item.id, mode);
  }
  /** Reconcile an adapter's client value after attaching server markup. */
  reconcileHydration(clientActiveStep: number): void {
    const host = getStepperHost(this);
    const index = Math.max(
      0,
      Math.min(host.items.length - 1, Math.trunc(clientActiveStep) || 0),
    );
    if (index === this.activeStep) return;
    this.send('error', {
      code: 'HYDRATION_MISMATCH',
      server: this.activeStep,
      client: index,
    });
    this.activeStep = index;
    host.hydrateRegion(host.items[index]?.id ?? '');
    this.writeUrl('replace');
  }
  /** Reconcile with the current URL using normal navigation guards. */
  fromUrl(): void {
    this.readUrl();
  }
  private readUrl = (): void => {
    const host = getStepperHost(this);
    const slug = this.route?.read();
    if (!slug) return;
    const to = host.indexOf(slug);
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
}
