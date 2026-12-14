import { describe, expect, it } from 'vitest';
import {
  limitationsMissingEvidence,
  staleLimitations,
} from './bench-limitations.js';

const base = {
  area: 'a',
  statement: 's',
  status: 'open' as const,
  lastVerifiedVersion: '1.0',
};
const items = [
  { ...base, id: 'L1', evidenceRunId: 'r1' },
  { ...base, id: 'L2' },
  {
    ...base,
    id: 'L3',
    notReproducibleReason: 'needs a device farm',
    lastVerifiedVersion: '0.9',
  },
];
describe('limitations', () => {
  it('requires evidence or a reason', () => {
    expect(limitationsMissingEvidence(items)).toEqual(['L2']);
  });
  it('flags stale entries', () => {
    expect(staleLimitations(items, '1.0')).toEqual(['L3']);
  });
});
