import { describe, expect, it } from 'vitest';
import {
  completedPlanCommands,
  createAiPlan,
  markPlanStep,
  shouldPlan,
} from './ai-planning-mode.js';

describe('ai planning', () => {
  it('plans by mode', () => {
    expect(shouldPlan('off', 5)).toBe(false);
    expect(shouldPlan('auto', 1)).toBe(false);
    expect(shouldPlan('auto', 2)).toBe(true);
    expect(shouldPlan('always', 1)).toBe(true);
  });
  it('tracks steps and exposes completed commands', () => {
    let p = createAiPlan([
      { text: 'a', commandIds: ['c1'] },
      { text: 'b', commandIds: ['c2', 'c3'] },
    ]);
    p = markPlanStep(p, 0, 'done');
    p = markPlanStep(p, 1, 'failed');
    expect(completedPlanCommands(p)).toEqual(['c1']);
  });
});
