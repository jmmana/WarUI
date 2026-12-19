import { isStepperServerSide } from './stepper-shared.js';
import type { WarStepperTemplate } from './stepper-model.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBasePersistence } from './stepper-base-persistence.js';

/** Region hydration and template values of the stepper. */
export abstract class WarStepperBaseHydration extends WarStepperBasePersistence {
  /** Attach a region once; used by idle, visibility and navigation triggers. */
  hydrateRegion(id: string): void {
    const host = getStepperHost(this);
    if (
      isStepperServerSide() ||
      !host.ready ||
      !host.items.some((item) => item.id === id) ||
      host.hydratedRegions.has(id)
    )
      return;
    host.hydratedRegions.add(id);
    const detail = { region: id };
    this.onHydrated?.(detail);
    this.send('region-hydrated', detail);
    if (
      host.hydratedRegions.size === host.items.length &&
      !host.hydrationDone
    ) {
      host.hydrationDone = true;
      this.onHydrated?.({ region: 'stepper' });
      this.send('region-hydrated', { region: 'stepper' });
    }
    this.requestUpdate();
  }
  private hydrateAll(): void {
    const host = getStepperHost(this);
    for (const item of host.items) this.hydrateRegion(item.id);
  }
  /** Whether a panel's optional client behaviour is attached. */
  isRegionHydrated(id: string): boolean {
    const host = getStepperHost(this);
    return host.hydratedRegions.has(id);
  }
  private domId(id: string, part: string): string {
    return `${this.idPrefix}-${part}-${encodeURIComponent(id)}`;
  }
  private templateValue(
    template: WarStepperTemplate | null | undefined,
    index: number,
  ): Node | string | undefined {
    const host = getStepperHost(this);
    if (!template || host.failedTemplates.has(template)) return undefined;
    try {
      return template(host.context(index));
    } catch (error) {
      if (!this.templateErrorBoundary) throw error;
      host.failedTemplates.add(template);
      // Lit's development marker is absent from its production distribution.
      if (this.devWarnings && 'litIssuedWarnings' in globalThis)
        console.warn('war-stepper template failed', error);
      this.send('template-error', { index, message: String(error) });
      return undefined;
    }
  }
  /** Allow a corrected template to run again without remounting the stepper. */
  resetTemplates(): void {
    const host = getStepperHost(this);
    host.failedTemplates.clear();
    host.panels.clear();
    this.requestUpdate();
  }
}
