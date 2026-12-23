import { getTooltipInternals } from './tooltip-internals.js';
import { TooltipApiBase } from './tooltip-base-api.js';
import { getTooltipElement } from './tooltip-host.js';

/** Holds the element lifecycle and internal state of the tooltip. */
export class TooltipRuntimeBase extends TooltipApiBase {
  /** The scheme the tooltip renders in. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' { return getTooltipInternals(getTooltipElement(this)).theme.scheme; }

  /** The density in effect, after region and `WarUIConfig` inheritance. */
  get resolvedDensity(): 'compact' | 'comfortable' | 'spacious' { return getTooltipInternals(getTooltipElement(this)).theme.density; }

  /** Current styling states, such as `open`, `hovered` or `empty`; also in `data-state`. */
  get stateList(): readonly string[] { return getTooltipInternals(getTooltipElement(this)).theme.states; }

  /** Stops queued updates, animation and resize work until `resume()`. */
  pause(): void { getTooltipInternals(getTooltipElement(this)).rel.pause(); }

  /** Applies everything queued while paused as one render. */
  resume(): void { getTooltipInternals(getTooltipElement(this)).rel.resume(); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const internals = getTooltipInternals(getTooltipElement(this));
    internals.rel.record(name);
    if (name === 'before-show' || name === 'show') internals.rel.materialise();
    try {
      return super.emit(name, detail, options);
    } catch (error) {
      internals.rel.fail('handler', error);
      return true;
    }
  }

  /** Clears the local usage counts. */
  resetStats(): void { getTooltipInternals(getTooltipElement(this)).stats = { opens: 0, byCause: {} }; }

  /** Last change summary produced by `describeChanges()`. */
  get changeSummary(): string { return getTooltipInternals(getTooltipElement(this)).summary; }
}
