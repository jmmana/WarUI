import { describe, expect, it } from 'vitest';
import { gridCommitRow, gridValidateRow } from './blazor-validation.js';

const required = (
  row: Readonly<Record<string, unknown>>,
): Record<string, string> => (row.name ? {} : { name: 'Name is required' });
const dates = (
  row: Readonly<Record<string, unknown>>,
): Record<string, string> =>
  Number(row.end) < Number(row.start) ? { end: 'End must be after start' } : {};
describe('blazor validation', () => {
  it('cell state and message linked to the editor', async () => {
    const r = await gridValidateRow({ name: '' }, [required]);
    expect(r.name).toEqual({
      state: 'invalid',
      message: 'Name is required',
      describedBy: 'err-name',
    });
  });
  it('cross-field rules run on commit', async () => {
    const events: string[] = [];
    const bad = await gridCommitRow(
      { name: 'x', start: 5, end: 1 },
      required,
      dates,
      {
        onRowValidating: () => events.push('validating'),
        onRowCommitted: () => events.push('committed'),
      },
    );
    expect(bad.committed).toBe(false);
    expect(bad.cells.end?.message).toContain('after start');
    const good = await gridCommitRow(
      { name: 'x', start: 1, end: 5 },
      required,
      dates,
      {
        onRowValidating: () => events.push('validating'),
        onRowCommitted: () => events.push('committed'),
      },
    );
    expect(good.committed).toBe(true);
    expect(events).toEqual(['validating', 'validating', 'committed']);
  });
});
