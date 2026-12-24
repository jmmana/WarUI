/** Options about motion, contrast and cues that do not rely on colour. */

export interface WarGanttA11yOptions {
  /** `auto` follows the system; `never` ignores it, only because you ask. */
  reducedMotion?: 'auto' | 'always' | 'never';
  /** `false` keeps your own colours in forced colors mode. */
  respectForcedColors?: boolean;
}

export interface WarGanttThemeOptions {
  /** Built-in theme made of system colours. */
  highContrast?: boolean;
  /** How progress shows in forced colors: filled, or only outlined. */
  forcedColorsStrategy?: 'system' | 'outline-only';
}

export interface WarGanttAnimationOptions {
  /** Milliseconds bars and rows take to move; 0, the default, is no motion. */
  duration?: number;
}

export interface WarGanttMotionDetail {
  reducedMotion: boolean;
}
