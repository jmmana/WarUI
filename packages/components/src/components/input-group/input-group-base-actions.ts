import type * as Actions from './features/actions.js';
import { loadFeature } from '../../base/features.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseKeyboard } from './input-group-base-keyboard.js';

/** Actions such as run, submit, copy and stepping of the input group. */
export abstract class WarInputGroupBaseActions extends WarInputGroupBaseKeyboard {
  private requestId = 0;
  private queued: string[] = [];
  private recentValues: string[] = [];
  private retried: string = '';
  // ---- actions -------------------------------------------------------------

  /**
   * Runs a named action (`submit`, `copy`, `clear`, `generate`, `increase`,
   * `decrease`, `voice`, `scan` or a menu id).
   */
  run(action: string, confirmed = false): Promise<void> {
    const feature = this.feature<typeof Actions>('actions');
    return feature
      ? feature.handleAction(getInputGroupHost(this), action, confirmed)
      : loadFeature<typeof Actions>(this, 'actions').then((loaded) =>
          loaded?.handleAction(getInputGroupHost(this), action, confirmed),
        );
  }
  /** Runs the failed action again. */
  retry(): Promise<void> {
    const feature = this.feature<typeof Actions>('actions');
    return feature
      ? feature.handleRetry(getInputGroupHost(this))
      : loadFeature<typeof Actions>(this, 'actions').then((loaded) =>
          loaded?.handleRetry(getInputGroupHost(this)),
        );
  }
  /** Validates and calls `onSubmit`, or submits the owning form. */
  submit(): Promise<void> {
    const feature = this.feature<typeof Actions>('actions');
    return feature
      ? feature.handleSubmit(getInputGroupHost(this))
      : loadFeature<typeof Actions>(this, 'actions').then((loaded) =>
          loaded?.handleSubmit(getInputGroupHost(this)),
        );
  }
  copy(): Promise<void> {
    const feature = this.feature<typeof Actions>('actions');
    return feature
      ? feature.handleCopy(getInputGroupHost(this))
      : loadFeature<typeof Actions>(this, 'actions').then((loaded) =>
          loaded?.handleCopy(getInputGroupHost(this)),
        );
  }
  /** Fills the first part with `generator()`. */
  generate(): Promise<void> {
    const feature = this.feature<typeof Actions>('actions');
    return feature
      ? feature.applyGenerated(getInputGroupHost(this))
      : loadFeature<typeof Actions>(this, 'actions').then((loaded) =>
          loaded?.applyGenerated(getInputGroupHost(this)),
        );
  }
  stepBy(direction: number): void {
    const host = getInputGroupHost(this);
    if (this.readOnly) return;
    const part = this.parts.find((p) => p.type === 'number') ?? this.parts[0]!;
    let next = Number(this.values[part.name] || 0) + direction * this.step;
    if (this.min !== undefined) next = Math.max(this.min, next);
    if (this.max !== undefined) next = Math.min(this.max, next);
    host.write(part.name, String(Math.round(next * 1e6) / 1e6));
    host.fire('change', host.detail(part.name, 'user'));
  }
}
