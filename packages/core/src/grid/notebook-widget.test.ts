import { describe, expect, it } from 'vitest';
import {
  GridNotebookWidget,
  gridNormalizeWidgetData,
} from './notebook-widget.js';

describe('notebook widget', () => {
  it('all three formats give the same keys and values', () => {
    const a = gridNormalizeWidgetData(
      {
        format: 'records',
        data: [
          { id: 1, v: 2.5 },
          { id: 2, v: 3 },
        ],
      },
      'id',
    );
    const b = gridNormalizeWidgetData(
      { format: 'columns', data: { id: [1, 2], v: [2.5, 3] } },
      'id',
    );
    const c = gridNormalizeWidgetData(
      {
        format: 'rows',
        columns: ['id', 'v'],
        data: [
          [1, 2.5],
          [2, 3],
        ],
      },
      'id',
    );
    expect(b).toEqual(a);
    expect(c).toEqual(a);
  });
  it('updates one keyed row without replacing data', () => {
    const w = new GridNotebookWidget({
      format: 'records',
      data: [
        { id: 1, v: 1 },
        { id: 2, v: 2 },
      ],
    });
    w.update_rows([{ id: 2, v: 9 }]);
    expect(w.rows[1]?.v).toBe(9);
    expect(w.replacements).toBe(0);
    expect(w.deltas).toBe(1);
  });
  it('close disconnects and releases', () => {
    const w = new GridNotebookWidget({ format: 'records', data: [{ id: 1 }] });
    w.close();
    w.update_rows([{ id: 1, v: 5 }]);
    expect(w).toMatchObject({ channelOpen: false, rendered: false, deltas: 0 });
  });
});
