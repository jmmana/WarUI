import { describe, expect, it } from 'vitest';
import {
  copyRecords,
  finishRecordCut,
  pasteRecords,
} from './record-clipboard.js';

interface R {
  id: string;
  name: string;
}
const rows: R[] = [
  { id: '1', name: 'a' },
  { id: '2', name: 'b' },
  { id: '3', name: 'c' },
];
const getId = (r: R) => r.id;

describe('record clipboard', () => {
  it('copies in id order and ignores unknown ids', () => {
    const p = copyRecords(rows, ['3', 'x', '1'], getId);
    expect(p.records.map(getId)).toEqual(['3', '1']);
  });
  it('pastes new records with regenerated ids', () => {
    let n = 10;
    const pasted = pasteRecords(
      copyRecords(rows, ['1'], getId),
      (r, id) => ({ ...r, id }),
      () => String(n++),
    );
    expect(pasted).toEqual([{ id: '10', name: 'a' }]);
    expect(rows[0]!.id).toBe('1');
  });
  it('removes cut rows only when the transaction committed', () => {
    const p = copyRecords(rows, ['2'], getId, true);
    expect(finishRecordCut(rows, p, getId, false)).toHaveLength(3);
    expect(finishRecordCut(rows, p, getId, true).map(getId)).toEqual([
      '1',
      '3',
    ]);
    expect(
      finishRecordCut(rows, copyRecords(rows, ['2'], getId), getId, true),
    ).toHaveLength(3);
  });
});
