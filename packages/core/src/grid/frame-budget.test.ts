import { describe, expect, it } from 'vitest';
import {
  GRID_FRAME_TRACE_SCHEMA_VERSION,
  GridFrameInstrumentation,
} from './frame-budget.js';

describe('frame budget', () => {
  it('does nothing when disabled', () => {
    const f = new GridFrameInstrumentation(false);
    f.record('scroll', 5);
    f.endFrame();
    expect(f.timedCalls).toBe(0);
    expect(f.getFrameStats().frames).toBe(0);
  });
  it('reports phases and exceeded budgets', () => {
    const seen: number[] = [];
    const f = new GridFrameInstrumentation(true, 16, (ms) => seen.push(ms));
    f.record('scroll', 4);
    f.record('renderer', 20);
    f.endFrame();
    f.record('patch', 2);
    f.endFrame();
    expect(f.getFrameStats()).toMatchObject({
      frames: 2,
      overBudget: 1,
      phases: { renderer: 20, patch: 2 },
    });
    expect(seen).toEqual([24]);
  });
  it('exports a versioned trace', () => {
    const f = new GridFrameInstrumentation(true);
    f.record('range', 1);
    f.endFrame();
    const t = JSON.parse(f.exportFrameTrace()) as {
      schemaVersion: number;
      frames: unknown[];
    };
    expect(t.schemaVersion).toBe(GRID_FRAME_TRACE_SCHEMA_VERSION);
    expect(t.frames).toHaveLength(1);
  });
});
