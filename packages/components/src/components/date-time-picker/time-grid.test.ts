import { expect, test } from 'vitest';
import {
  TimeGridModel,
  displayTime,
  formatFilterExpression,
  matchesFilter,
  parseFilterExpression,
  parseTimeText,
  type TimeGridOptions,
} from './time-grid.js';

const make = (extra: Partial<TimeGridOptions> = {}) =>
  new TimeGridModel({
    columns: ['start', 'end'],
    rows: [
      { start: '09:00', end: '17:00' },
      { start: '10:00', end: '18:00' },
      { start: '11:00', end: '19:00' },
    ],
    enableEditHistory: true,
    ...extra,
  });

test('parses typed and pasted times', () => {
  expect(parseTimeText('9am')).toBe('09:00');
  expect(parseTimeText('2:30 PM')).toBe('14:30');
  expect(parseTimeText('0930')).toBe('09:30');
  expect(parseTimeText('12am')).toBe('00:00');
  expect(parseTimeText('25:00')).toBeUndefined();
  expect(parseTimeText('banana')).toBeUndefined();
  expect(parseTimeText('09:07', { step: 15 })).toBe('09:00');
  expect(displayTime('14:30', true)).toBe('2:30 PM');
});

test('F09 triggers and editable condition', () => {
  const g = make({
    startEditOn: ['dblclick', 'typing'],
    cellEditableCondition: (c) => c.row % 2 === 0,
  });
  expect(g.begin('enter', { row: 0, column: 'start' })).toBe(false);
  expect(g.begin('dblclick', { row: 1, column: 'start' })).toBe(false);
  expect(g.begin('typing', { row: 0, column: 'start' }, '1')).toBe(true);
  expect(g.draft).toBe('1');
});

test('F10 commit, cancel, blur policy and veto', () => {
  const g = make({
    beforeCommit: (c) => (c.newValue! > '22:00' ? 'Too late.' : undefined),
  });
  const seen: string[] = [];
  (['afterCellEdit', 'cancelCellEdit'] as const).forEach((n) =>
    g.on(n, () => seen.push(n)),
  );
  g.begin('enter');
  g.setDraft('9:30');
  g.commitEdit();
  expect(g.rows[0]?.start).toBe('09:30');
  g.begin('enter');
  g.setDraft('23:00');
  expect(g.commitEdit()).toBe(false);
  expect(g.veto).toBe('Too late.');
  g.cancelEdit();
  expect(seen).toEqual(['afterCellEdit', 'cancelCellEdit']);
  const c = make({ blurPolicy: 'cancel' });
  c.begin('enter');
  c.setDraft('08:00');
  c.blur();
  expect(c.rows[0]?.start).toBe('09:00');
});

test('F11 tab and enter navigation', () => {
  const g = make({
    wrapNavigation: true,
    enterBehavior: 'commitAndMoveDown',
    keepEditingOnNavigate: true,
  });
  g.begin('enter');
  g.setDraft('0900');
  g.tab();
  expect(g.current).toEqual({ row: 0, column: 'end' });
  expect(g.editing).toBeDefined();
  g.setDraft('1700');
  g.tab();
  expect(g.current).toEqual({ row: 1, column: 'start' });
  g.enter();
  expect(g.current).toEqual({ row: 2, column: 'start' });
  const nowrap = make();
  nowrap.current = { row: 0, column: 'end' };
  expect(nowrap.tab()).toBe(false);
});

test('F12 invalid commit policies', () => {
  const rowValidator = (r: Record<string, string | null>) =>
    r.end! <= r.start! ? 'End must be after start.' : undefined;
  for (const policy of ['block', 'revert', 'allowAndFlag'] as const) {
    const g = make({ rowValidator, invalidCommitPolicy: policy });
    g.current = { row: 0, column: 'end' };
    g.begin('enter');
    g.setDraft('08:00');
    g.commitEdit();
    expect(g.rows[0]?.end).toBe(policy === 'allowAndFlag' ? '08:00' : '17:00');
    expect(g.editing !== undefined).toBe(policy === 'block');
    expect(g.getCellErrors().length).toBe(policy === 'allowAndFlag' ? 1 : 0);
  }
});

test('F14 and F15 filters', () => {
  const g = make();
  g.setFilter('start', {
    condition: 'between',
    term: '09:30',
    terms: ['09:30', '10:30'],
  });
  expect(g.visibleRows()).toEqual([1]);
  expect(parseFilterExpression('>=9am')).toEqual({
    condition: 'gte',
    term: '09:00',
  });
  expect(formatFilterExpression({ condition: 'gte', term: '09:00' })).toBe(
    '>=09:00',
  );
  expect(parseFilterExpression('9am-12pm')?.condition).toBe('between');
  expect(g.setFilterText('start', '25:00')).toBe(false);
  expect(g.visibleRows()).toEqual([1]);
  g.clearFilter();
  expect(g.visibleRows().length).toBe(3);
  expect(matchesFilter('09:00', { condition: 'lt', term: '09:00' })).toBe(
    false,
  );
});

test('F16 copy', () => {
  const g = make();
  const cell = { row: 0, column: 'start' };
  expect(g.copy([cell]).text).toBe('09:00');
  expect(g.copy([{ row: 0, column: 'end' }], 'display').text).toBe('5:00 PM');
  expect(g.copy([cell], 'value', { html: true }).html).toContain(
    'data-value="09:00"',
  );
});

test('F17 and F18 paste and undo', () => {
  const g = make();
  const rejected: unknown[] = [];
  g.on('pasteRejected', (d) => rejected.push(d));
  expect(g.paste('banana')).toBe(false);
  expect(rejected.length).toBe(1);
  expect(g.paste('09:07', { row: 0, column: 'start' }, { step: 15 })).toBe(
    true,
  );
  expect(g.rows[0]?.start).toBe('09:00');
  const atomic = g.pasteRange(
    '08:00\tx\n07:00\t06:00',
    { row: 0, column: 'start' },
    { policy: 'atomic' },
  );
  expect(atomic.rejected.length).toBe(1);
  expect(g.rows[0]?.start).toBe('09:00');
  const part = g.pasteRange('08:00\tx\n07:00\t06:00', {
    row: 0,
    column: 'start',
  });
  expect(part.applied.length).toBe(3);
  expect(g.rows[1]?.end).toBe('06:00');
  g.undoLastPaste();
  expect(g.rows[1]?.end).toBe('18:00');
  const ext = g.pasteRange(
    '1\n2\n3\n4',
    { row: 2, column: 'start' },
    { extendRows: true },
  );
  expect(ext.applied.length).toBe(4);
  expect(g.rows.length).toBe(6);
});

test('F21 history', () => {
  const g = make({ historyLimit: 2 });
  for (const t of ['01:00', '02:00', '03:00']) {
    g.begin('enter');
    g.setDraft(t);
    g.commitEdit();
  }
  expect(g.historyState()).toEqual({ undo: 2, redo: 0 });
  g.undo();
  expect(g.rows[0]?.start).toBe('02:00');
  expect(g.historyState().redo).toBe(1);
  g.redo();
  expect(g.rows[0]?.start).toBe('03:00');
  g.undo();
  g.begin('enter');
  g.setDraft('05:00');
  g.commitEdit();
  expect(g.historyState().redo).toBe(0);
  g.clearHistory();
  expect(g.undo()).toBe(false);
});
