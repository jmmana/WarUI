import type { WarSkeleton } from './war-skeleton.js';
import { findFocusable, isDevelopmentBuild } from './skeleton-loading.js';
import { isDevMode, devWarn } from '../../base/dev-warn.js';
import { getSkeletonHost } from './skeleton-host.js';
import { SkeletonBaseTheme } from './skeleton-base-theme.js';

/** Accessibility diagnostics and reduced motion of the skeleton. */
export abstract class SkeletonBaseDiagnostics extends SkeletonBaseTheme {
  /**
   * Looks for focusable elements inside custom placeholders and warns about them in
   * development; returns the problems found (empty while no placeholder is shown).
   * Never throws and does nothing in production builds.
   * @exception default-path
   */
  checkAccessibility(): string[] {
    const host = getSkeletonHost(this);
    const problems: string[] = [];
    if (!host.shown) return problems;
    const custom = [...this.querySelectorAll(':scope > [slot=placeholder]')];
    const traps = findFocusable(custom);
    if (traps.length)
      problems.push(
        `${traps.length} focusable element(s) inside the placeholder slot; placeholders must not be interactive.`,
      );
    if (problems.length) {
      const enabled =
        (this.constructor as typeof WarSkeleton).development || isDevMode() || isDevelopmentBuild();
      for (const problem of problems) devWarn('war-skeleton', problem, enabled);
    }
    return problems;
  }


  /** Prefers reduced motion, run by the default mount. @exception default-path */
  private prefersReducedMotion(): boolean {
    const host = getSkeletonHost(this);
    if (!host.respectReducedMotion) return false;
    return (
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false
    );
  }
}
