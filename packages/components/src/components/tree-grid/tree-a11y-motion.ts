import { TreeA11yMove } from './tree-a11y-move.js';

/** Reduced motion and scroll behavior preferences. */
export abstract class TreeA11yMotion extends TreeA11yMove {
  // ------------------------------------------------------- motion and theme

  protected onMedia = (): void => {
    this.reducedNow = !!this.reducedQuery?.matches;
    this.apply();
    this.grid.requestUpdate();
  };

  protected bindMedia(): void {
    if (this.reducedQuery || typeof matchMedia !== 'function') {
      this.apply();
      return;
    }
    this.reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedNow = this.reducedQuery.matches;
    this.reducedQuery.addEventListener?.('change', this.onMedia);
    this.apply();
  }

  effectiveMotion(): 'reduce' | 'full' {
    const m = this.g.motion ?? 'system';
    if (m === 'reduce') return 'reduce';
    if (m === 'full') return 'full';
    return this.reducedNow ? 'reduce' : 'full';
  }

  effectiveScrollBehavior(): 'auto' | 'smooth' {
    return this.effectiveMotion() === 'reduce'
      ? 'auto'
      : (this.g.scrollBehavior ?? 'auto');
  }

  protected apply(): void {
    const m = this.effectiveMotion();
    if (this.grid.dataset) this.grid.dataset['motion'] = m;
    if (m !== this.lastMotion) {
      if (this.lastMotion) this.fire('motion-change', { motion: m });
      this.lastMotion = m;
    }
    const d = this.g.animationDuration;
    if (d !== undefined)
      this.grid.style?.setProperty(
        '--war-tree-animation-duration',
        m === 'reduce' ? '0ms' : `${d}ms`,
      );
    else this.grid.style?.removeProperty('--war-tree-animation-duration');
    const tokens =
      this.g.theme === 'high-contrast' ? this.g.highContrastTokens : undefined;
    for (const [k, v] of Object.entries(tokens ?? {}))
      this.grid.style?.setProperty(k, v);
    if (this.g.forcedColorsAdjust)
      this.grid.style?.setProperty(
        'forced-color-adjust',
        this.g.forcedColorsAdjust,
      );
    const min = this.g.minTargetSize;
    if (min !== undefined) this.grid.style?.setProperty('--_target', `${min}px`);
    this.grid.toggleAttribute('data-a11y-debug', !!this.g.a11yDebugOverlay);
  }

  update(): void {
    this.apply();
  }
}
