import { describe, expect, it } from 'vitest';
import {
  scenarioFromShareUrl,
  scenarioShareUrl,
  validateScenarioConfig,
} from './bench-scenario-builder.js';

describe('scenario builder', () => {
  it('validates with field errors and limits', () => {
    expect(validateScenarioConfig({ rows: 10, columns: 5, seed: 1 })).toEqual(
      {},
    );
    expect(
      validateScenarioConfig({ rows: 3_000_000, columns: 0, seed: 1.5 }),
    ).toEqual({
      rows: 'rows exceeds the limit of 2000000',
      columns: 'columns must be a positive integer',
      seed: 'seed must be an integer',
    });
  });
  it('round-trips share links', () => {
    const c = { rows: 10, columns: 5, seed: 1 };
    expect(scenarioFromShareUrl(scenarioShareUrl(c))).toEqual(c);
    expect(scenarioFromShareUrl('https://x/')).toBeUndefined();
  });
});
