import { describe, expect, it } from 'vitest';
import {
  enterpriseScenario,
  estimateScenarioMemoryMb,
  scenarioMemoryWarning,
} from './bench-enterprise-scenario.js';

describe('enterprise scenario', () => {
  it('is serializable and includes multi sort and two group levels', () => {
    const copy = JSON.parse(
      JSON.stringify(enterpriseScenario),
    ) as typeof enterpriseScenario;
    expect(copy).toEqual(enterpriseScenario);
    expect(copy.sortKeys).toBe(2);
    expect(copy.groupLevels).toBe(2);
  });
  it('warns on low memory only', () => {
    expect(estimateScenarioMemoryMb(enterpriseScenario)).toBe(229);
    expect(scenarioMemoryWarning(enterpriseScenario, 0.5)).toContain('229');
    expect(scenarioMemoryWarning(enterpriseScenario, 8)).toBeUndefined();
    expect(scenarioMemoryWarning(enterpriseScenario)).toBeUndefined();
  });
});
