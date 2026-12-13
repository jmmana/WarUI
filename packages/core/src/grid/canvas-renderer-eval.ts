export type GridRendererKind = 'dom' | 'hybrid-canvas-experimental';

export interface GridRendererChoice {
  readonly renderer: GridRendererKind;
  readonly warnings: string[];
  readonly fellBack: boolean;
}

/** Chooses a renderer: experimental canvas is off by default, warns when enabled, falls back to DOM. */
export function gridChooseCanvasRenderer(
  requested: GridRendererKind | undefined,
  support: { canvas: boolean; a11yMirror: boolean },
  onRendererFallback: (reason: string) => void = () => undefined,
): GridRendererChoice {
  const warnings: string[] = [];
  if (requested !== 'hybrid-canvas-experimental')
    return { renderer: 'dom', warnings, fellBack: false };
  warnings.push(
    'hybrid-canvas-experimental renderer is experimental and not production ready',
  );
  if (!support.canvas || !support.a11yMirror) {
    onRendererFallback(
      !support.canvas ? 'canvas unavailable' : 'accessibility mirror missing',
    );
    return { renderer: 'dom', warnings, fellBack: true };
  }
  return { renderer: 'hybrid-canvas-experimental', warnings, fellBack: false };
}

/** Device pixel ratios the visual regression suite covers. */
export const GRID_CANVAS_DPR_MATRIX = [1, 2, 3] as const;

/** Backing store size so text stays sharp at the given DPR. */
export function gridCanvasBackingSize(
  cssWidth: number,
  cssHeight: number,
  dpr: number,
): { width: number; height: number } {
  return {
    width: Math.round(cssWidth * dpr),
    height: Math.round(cssHeight * dpr),
  };
}

export interface GridRendererReport {
  readonly decision: 'go' | 'no-go';
  readonly reasons: string[];
}

/** Go/no-go: promoted only with a11y parity and a measured improvement. */
export function gridRendererDecision(
  a11yParity: boolean,
  measuredGainPct: number,
  minGainPct = 25,
): GridRendererReport {
  const reasons: string[] = [];
  if (!a11yParity)
    reasons.push('keyboard and screen reader output differ from DOM mode');
  if (measuredGainPct < minGainPct)
    reasons.push(`measured gain ${measuredGainPct}% is below ${minGainPct}%`);
  return { decision: reasons.length ? 'no-go' : 'go', reasons };
}
