import { describe, expect, it } from 'vitest';
import { buildRecordInsight, insightFieldsUsed } from './ai-record-insights.js';

describe('record insights', () => {
  const rec = { id: '1', name: 'Ada', salary: 10 };
  it('sends only allowed fields', () => {
    const r = buildRecordInsight(rec, 'who?', {
      fields: ['name'],
      related: [{ name: 'B', salary: 2 }],
    });
    expect(r.record).toEqual({ name: 'Ada' });
    expect(r.related).toEqual([{ name: 'B' }]);
  });
  it('reports fields used', () => {
    const r = buildRecordInsight(rec, 'who?', { fields: ['name'] });
    expect(insightFieldsUsed(r, ['name', 'salary'])).toEqual(['name']);
  });
});
