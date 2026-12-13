import {
  TimeGridModel,
  displayTime,
  type TimeGridOptions,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const rows = () => [
  { start: '09:00', end: '17:00' },
  { start: '10:00', end: '18:00' },
  { start: '11:00', end: '19:00' },
];
const base = {
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '09:00',
  inputMode: 'freeText',
};

/** Builds the headless grid, prints it after every change and logs its events. */
function grid(h: Harness, extra: Partial<TimeGridOptions> = {}) {
  const model = new TimeGridModel({
    columns: ['start', 'end'],
    rows: rows(),
    enableEditHistory: true,
    ...extra,
  });
  const out = h.note('Grid', '');
  const draw = () => {
    const editing = model.editing
      ? ` editing ${model.editing.row}:${model.editing.column}`
      : '';
    out.textContent = `Grid: ${model.rows
      .map(
        (r, i) =>
          `${model.visibleRows().includes(i) ? '' : '(hidden) '}${r.start ?? '-'}..${r.end ?? '-'}`,
      )
      .join(
        ' | ',
      )} current ${model.current.row}:${model.current.column}${editing}`;
  };
  for (const name of [
    'beginCellEdit',
    'afterCellEdit',
    'cancelCellEdit',
    'cellError',
    'cellNav',
    'filterChanged',
    'filterParseError',
    'pasteRejected',
    'afterRangePaste',
    'historyChanged',
  ] as const)
    model.on(name, (d) => {
      h.log(`${name} ${JSON.stringify(d)}`);
      draw();
    });
  draw();
  const act = (label: string, run: () => unknown) =>
    h.button(label, () => {
      run();
      draw();
    });
  return { model, act, draw };
}

const type = (m: TimeGridModel, text: string) => m.setDraft(text);

export const timeDemos15: Record<string, Feature> = {
  'TIME-A11-F09': {
    title: 'Time column cell editor in the data grid',
    behaviour:
      'Double-click, Enter, F2 or typing opens the editor; non-editable rows ignore every trigger.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {
        cellEditableCondition: (c) => c.row % 2 === 0,
      });
      act('Double-click row 0', () =>
        model.begin('dblclick', { row: 0, column: 'start' }),
      );
      act('Type 1 on row 0', () =>
        model.begin('typing', { row: 0, column: 'end' }, '1'),
      );
      act('F2 on row 1 (not editable)', () =>
        h.log(
          `opened=${String(model.begin('f2', { row: 1, column: 'start' }))}`,
        ),
      );
    },
  },
  'TIME-A11-F10': {
    title: 'Commit and cancel semantics in the grid editor',
    behaviour:
      'Enter commits, Escape cancels, blurPolicy decides what a click elsewhere does and beforeCommit can veto.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {
        beforeCommit: (c) =>
          c.newValue !== null && c.newValue > '22:00'
            ? 'Closed after 22:00.'
            : undefined,
      });
      act('Edit and type 10:15', () => {
        model.begin('enter');
        type(model, '10:15');
      });
      act('commitEdit()', () => model.commitEdit());
      act('cancelEdit()', () => model.cancelEdit());
      act('Type 23:00 and commit', () => {
        model.begin('enter');
        type(model, '23:00');
        model.commitEdit();
        h.log(`veto: ${model.veto ?? 'none'}`);
      });
      act('Click elsewhere (blur)', () => model.blur());
    },
  },
  'TIME-A11-F11': {
    title: 'Tab and Enter navigation between cells',
    behaviour:
      'Tab commits and moves right, Enter commits and optionally moves down; wrapNavigation and keepEditingOnNavigate change the flow.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {
        wrapNavigation: true,
        enterBehavior: 'commitAndMoveDown',
        keepEditingOnNavigate: true,
      });
      act('Edit 0900, Tab', () => {
        if (!model.editing) model.begin('enter');
        type(model, '0900');
        model.tab();
      });
      act('Type 1700, Enter', () => {
        type(model, '1700');
        model.enter();
      });
      act('Shift+Tab', () => model.tab(true));
    },
  },
  'TIME-A11-F12': {
    title: 'Cell-level validation in the grid editor',
    behaviour:
      'End must be after start; invalidCommitPolicy block, revert or allowAndFlag decides what happens to a bad value.',
    props: base,
    setup: (h) => {
      const rowValidator = (r: Record<string, string | null>) =>
        r.end !== null && r.start !== null && r.end <= r.start
          ? 'End must be after start.'
          : undefined;
      let policy: 'block' | 'revert' | 'allowAndFlag' = 'block';
      const { model, act } = grid(h, {
        rowValidator,
        get invalidCommitPolicy() {
          return policy;
        },
      });
      for (const p of ['block', 'revert', 'allowAndFlag'] as const)
        act(`Policy ${p}`, () => {
          policy = p;
          h.log(`policy = ${p}`);
        });
      act('Set end 08:00', () => {
        model.current = { row: 0, column: 'end' };
        model.begin('enter');
        type(model, '08:00');
        model.commitEdit();
      });
      act('getCellErrors()', () =>
        h.log(JSON.stringify(model.getCellErrors())),
      );
    },
  },
  'TIME-A11-F13': {
    title: 'Display formatter and edit value separation in grid cells',
    behaviour:
      'The model keeps HH:mm while the cell shows a locale display; sorting and export use the raw value.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {});
      model.rows[0]!.start = '00:30';
      model.rows[1]!.start = '01:00';
      model.rows[2]!.start = '12:30';
      act('Show 12-hour', () =>
        h.log(
          model.rows.map((r) => displayTime(r.start ?? null, true)).join(', '),
        ),
      );
      act('Show 24-hour', () =>
        h.log(
          model.rows.map((r) => displayTime(r.start ?? null, false)).join(', '),
        ),
      );
      act('Sort by value', () =>
        model.rows.sort((a, b) => (a.start ?? '').localeCompare(b.start ?? '')),
      );
      act('Export CSV', () => h.log(model.rows.map((r) => r.start).join('\n')));
    },
  },
  'TIME-A11-F14': {
    title: 'Time column filter using the picker',
    behaviour:
      'A between, before or after condition hides rows outside the range; clearing restores them.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {});
      act('Between 09:30 and 10:30', () =>
        model.setFilter('start', {
          condition: 'between',
          term: '09:30',
          terms: ['09:30', '10:30'],
        }),
      );
      act('Before 10:00', () =>
        model.setFilter('start', { condition: 'lt', term: '10:00' }),
      );
      act('Clear filter', () => model.clearFilter('start'));
    },
  },
  'TIME-A11-F15': {
    title: 'Quick text filter parsing for time expressions',
    behaviour:
      'Typing >=9am filters rows; an invalid expression reports a parse error and keeps the previous filter.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {});
      for (const text of ['>=10am', '9am-10:30', '25:00'])
        act(`Filter ${text}`, () =>
          h.log(`applied=${String(model.setFilterText('start', text))}`),
        );
      act('Clear filter', () => model.clearFilter());
    },
  },
  'TIME-A11-F16': {
    title: 'Copy time values to the clipboard',
    behaviour:
      'copy() returns display or value text, plus an HTML flavour carrying the canonical value.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {});
      const cells = [
        { row: 0, column: 'start' },
        { row: 1, column: 'end' },
      ];
      act('Copy as value', () =>
        h.log(JSON.stringify(model.copy(cells, 'value'))),
      );
      act('Copy as display', () =>
        h.log(JSON.stringify(model.copy(cells, 'display'))),
      );
      act('Copy with HTML', () =>
        h.log(JSON.stringify(model.copy(cells, 'value', { html: true }))),
      );
    },
  },
  'TIME-A11-F17': {
    title: 'Paste parsing of time values',
    behaviour:
      'Pasted text such as 2:30 PM or 0930 becomes HH:mm; unparseable text raises pasteRejected and changes nothing.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {});
      for (const text of ['2:30 PM', '0930', '9am', 'banana'])
        act(`Paste ${text}`, () => model.paste(text));
      act('Paste 09:07 snapped to 15', () =>
        model.paste('09:07', model.current, { step: 15 }),
      );
    },
  },
  'TIME-A11-F18': {
    title: 'Multi-cell range paste into time columns',
    behaviour:
      'Under partial, valid cells update and bad ones are reported; under atomic one bad cell aborts everything; undo restores them.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, {});
      const text = '08:00\t12:00\nnope\t13:00\n07:30\t9pm';
      act('Paste partial', () =>
        h.log(
          JSON.stringify(
            model.pasteRange(
              text,
              { row: 0, column: 'start' },
              { policy: 'partial' },
            ).rejected,
          ),
        ),
      );
      act('Paste atomic', () =>
        h.log(
          JSON.stringify(
            model.pasteRange(
              text,
              { row: 0, column: 'start' },
              { policy: 'atomic' },
            ).rejected,
          ),
        ),
      );
      act('Paste and extend rows', () =>
        model.pasteRange(
          '01:00\n02:00\n03:00\n04:00',
          { row: 1, column: 'start' },
          { extendRows: true },
        ),
      );
      act('undoLastPaste()', () => model.undoLastPaste());
    },
  },
  'TIME-A11-F21': {
    title: 'Edit history, undo and redo for grid time edits',
    behaviour:
      'Every commit is one history entry, a range paste is one grouped entry, and a new edit after undo clears redo.',
    props: base,
    setup: (h) => {
      const { model, act } = grid(h, { historyLimit: 10 });
      act('Edit to 12:00', () => {
        model.begin('enter');
        type(model, '12:00');
        model.commitEdit();
      });
      act('Range paste', () =>
        model.pasteRange('01:00\n02:00', { row: 1, column: 'start' }),
      );
      act('undo()', () => model.undo());
      act('redo()', () => model.redo());
      act('clearHistory()', () => model.clearHistory());
    },
  },
};
