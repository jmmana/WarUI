import { describe, expect, it } from 'vitest';
import { createAiCellEngine } from './formula-ai-cells.js';

describe('ai cell formulas', () => {
  it('does not exist without a provider', async () => {
    const e = createAiCellEngine();
    expect(e.available).toBe(false);
    expect(await e.run('A1', 'x')).toBe('#NAME?');
  });
  it('substitutes fields, caches and marks stale', async () => {
    let calls = 0;
    const e = createAiCellEngine((p) => {
      calls++;
      return Promise.resolve(p.toUpperCase());
    });
    const prompt = e.expand('summarise $name', { name: 'ada' });
    expect(prompt).toBe('summarise ada');
    expect(await e.run('A1', prompt)).toBe('SUMMARISE ADA');
    await e.run('A1', prompt);
    expect(calls).toBe(1);
    e.markFieldEdited('A1');
    expect(e.isStale('A1')).toBe(true);
    await e.run('A1', prompt);
    expect(calls).toBe(2);
    expect(e.isStale('A1')).toBe(false);
  });
  it('maps provider errors to an error value', async () => {
    const e = createAiCellEngine(() => Promise.reject(new Error('down')));
    expect(await e.run('A1', 'x')).toBe('#AI_ERROR!');
  });
});
