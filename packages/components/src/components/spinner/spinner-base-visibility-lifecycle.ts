import { SpinnerBaseUpdatedLayout } from './spinner-base-updated-layout.js';
import { getSpinnerHost } from './spinner-host.js';
import { type WarSpinnerDiagnostics,type WarSpinnerState } from './spinner-reliability.js';
import { activeTimerCount,destroy,diagnostics,getState,handleLocaleChange,handleVisibilityChange,promotePreUpgradeProperties,syncTheme,unwatchMotion,unwatchVisibility,watchMotion,watchVisibility } from './spinner-visibility-lifecycle.js';

export class SpinnerBaseVisibilityLifecycle extends SpinnerBaseUpdatedLayout {
  private watchMotion(): void { watchMotion(getSpinnerHost(this)); }

  private unwatchMotion(): void { unwatchMotion(getSpinnerHost(this)); }

  /** Resolves `theme` and maps it onto the WarUI tokens of this instance. */
  private syncTheme(): void { syncTheme(getSpinnerHost(this)); }

  private readonly handleVisibilityChange = (): void => handleVisibilityChange(getSpinnerHost(this));

  private watchVisibility(): void { watchVisibility(getSpinnerHost(this)); }

  private unwatchVisibility(): void { unwatchVisibility(getSpinnerHost(this)); }

  private promotePreUpgradeProperties(): void { promotePreUpgradeProperties(getSpinnerHost(this)); }

  /** `lang` or `dir` changed somewhere above: render again, nothing else is reset. */
  private readonly handleLocaleChange = (): void => handleLocaleChange(getSpinnerHost(this));

  /** Deterministically tears down timers, listeners, `inert` scopes, and removes the element from the DOM. */
  destroy(): void { destroy(getSpinnerHost(this)); }

  /** Number of active timers managed by this spinner instance. */
  get activeTimerCount(): number { return activeTimerCount(getSpinnerHost(this)); }

  /** Returns a deterministic snapshot of the spinner's current runtime state. */
  getState(): WarSpinnerState { return getState(getSpinnerHost(this)); }

  /** Returns local performance, CSP, timer and dev-mode diagnostic telemetry. */
  diagnostics(): WarSpinnerDiagnostics { return diagnostics(getSpinnerHost(this)); }
}
