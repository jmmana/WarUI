import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseForm } from './gauge-base-form.js';

/** Public value API and accessible summary of the gauge. */
export abstract class GaugeBaseApi extends GaugeBaseForm {
  /* ---------- public methods ---------- */

  setValue(value: number, options: { animate?: boolean } = {}): void {
    const host = getGaugeHost(this);
    const next = host.limit(value);
    if (options.animate === false) {
      host.value = next;
      host.stop();
      host.shown = next;
    } else host.value = next;
  }

  increment(steps = 1): void {
    const host = getGaugeHost(this);
    this.setValue((host.value ?? host.domain.min) + host.step * steps);
  }

  decrement(steps = 1): void {
    this.increment(-steps);
  }

  reset(): void {
    const host = getGaugeHost(this);
    host.value = host.defaultValue;
    host.peak = null;
  }

  resetPeak(): void {
    const host = getGaugeHost(this);
    host.peak = host.value;
  }


  /** Feeds a telemetry sample through smoothing, deadband and `maxFps`. */
  pushValue(sample: number): boolean {
    const host = getGaugeHost(this);
    if (!Number.isFinite(sample)) return false;
    const previous = host.value ?? sample;
    const next = previous + (sample - previous) * host.smoothingFactor;
    const now = performance.now();
    if (host.maxFps > 0 && now - host.lastPush < 1000 / host.maxFps)
      return false;
    if (host.value !== null && Math.abs(next - previous) < host.minRenderDelta)
      return false;
    host.lastPush = now;
    host.value = next;
    return true;
  }


  /** Draws the target value now, skipping any running animation. */
  flush(): void {
    const host = getGaugeHost(this);
    host.stop();
    host.shown = host.value ?? host.domain.min;
  }


  getAccessibleSummary(): string {
    const host = getGaugeHost(this);
    const { min, max } = host.domain;
    const base =
      host.value === null
        ? host.text.emptyText
        : host.text.summary
            .replace('{value}', host.valueText())
            .replace('{min}', host.format(min))
            .replace('{max}', host.format(max));
    const ranges = host.describeRanges
      ? (host.ranges ?? []).map(
          (r) =>
            `${r.label ?? host.text.range}: ${host.format(r.start)} - ${host.format(r.end)}`,
        )
      : [];
    return [host.label, base, ...ranges].filter(Boolean).join('. ');
  }
}
