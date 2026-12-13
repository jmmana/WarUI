import { describe, expect, it } from 'vitest';
import {
  gridCanvasBackingSize,
  gridChooseCanvasRenderer,
  gridRendererDecision,
} from './canvas-renderer-eval.js';

const ok = { canvas: true, a11yMirror: true };
describe('canvas renderer eval', () => {
  it('is off by default', () => {
    expect(gridChooseCanvasRenderer(undefined, ok).renderer).toBe('dom');
  });
  it('warns when enabled and falls back without support', () => {
    const reasons: string[] = [];
    const on = gridChooseCanvasRenderer('hybrid-canvas-experimental', ok);
    expect(on.warnings[0]).toContain('experimental');
    expect(on.renderer).toBe('hybrid-canvas-experimental');
    const off = gridChooseCanvasRenderer(
      'hybrid-canvas-experimental',
      { canvas: true, a11yMirror: false },
      (r) => reasons.push(r),
    );
    expect(off).toMatchObject({ renderer: 'dom', fellBack: true });
    expect(reasons).toEqual(['accessibility mirror missing']);
  });
  it('backing store scales with DPR', () => {
    expect(gridCanvasBackingSize(100, 30, 3)).toEqual({
      width: 300,
      height: 90,
    });
  });
  it('decision requires a11y parity and gain', () => {
    expect(gridRendererDecision(true, 40).decision).toBe('go');
    expect(gridRendererDecision(false, 40).decision).toBe('no-go');
    expect(gridRendererDecision(true, 5).reasons).toHaveLength(1);
  });
});
