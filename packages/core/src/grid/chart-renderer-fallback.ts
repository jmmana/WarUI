export type GridChartRenderer = 'auto' | 'webgl' | 'canvas';

export interface GridRendererEnv {
  readonly webgl: boolean;
  readonly canvas: boolean;
  readonly contextLost?: boolean;
}

/** Chooses a renderer; falls back to canvas when WebGL is unavailable or the context is lost, with an event reason. */
export function gridChooseRenderer(
  requested: GridChartRenderer,
  env: GridRendererEnv,
  pointCount: number,
  webglThreshold = 50_000,
): { renderer: 'webgl' | 'canvas' | 'none'; fallback?: string } {
  const wantsWebgl =
    requested === 'webgl' ||
    (requested === 'auto' && pointCount >= webglThreshold);
  if (wantsWebgl) {
    if (env.webgl && !env.contextLost) return { renderer: 'webgl' };
    if (env.canvas)
      return {
        renderer: 'canvas',
        fallback: env.contextLost ? 'WebGL context lost' : 'WebGL unavailable',
      };
    return { renderer: 'none', fallback: 'No renderer available' };
  }
  return env.canvas
    ? { renderer: 'canvas' }
    : { renderer: 'none', fallback: 'No renderer available' };
}

/** Both renderers draw from the same point list, so they show the same data. */
export function gridRenderPoints(
  points: readonly { x: number; y: number }[],
  width: number,
  height: number,
): { x: number; y: number }[] {
  const maxX = Math.max(...points.map((p) => p.x), 1);
  const maxY = Math.max(...points.map((p) => p.y), 1);
  return points.map((p) => ({
    x: Math.round((p.x / maxX) * width),
    y: Math.round(height - (p.y / maxY) * height),
  }));
}
