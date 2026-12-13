import { describe, expect, it } from 'vitest';
import { auditGridModuleTestMap } from './module-test-map.js';

describe('module test map', () => {
  it('flags gaps', () => {
    const r = auditGridModuleTestMap([
      { module: 'a', tests: ['a.test.ts'], coverage: 90 },
      { module: 'b', tests: [] },
      { module: 'c', tests: ['x.spec.ts'], coverage: 50 },
    ]);
    expect(r).toEqual({
      untested: ['b'],
      misnamed: ['c'],
      belowThreshold: ['c'],
    });
  });
});
