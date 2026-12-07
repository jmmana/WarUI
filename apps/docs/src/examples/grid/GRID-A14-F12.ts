import {
  createDateEditor,
  type ColumnDef,
  type DateEditor,
  type DateEditorParams,
  type DateValueType,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Task {
  id: string;
  task: string;
  start: string | Date | null;
  due: string | Date | null;
}

const source = `import { createDateEditor } from '@warlockcode/warui-core';

const editor = createDateEditor({
  locale: 'en-GB',
  valueType: 'iso',
  min: '2025-01-01',
  disabledDates: (iso) => [0, 6].includes(new Date(iso + 'T00:00:00Z').getUTCDay()),
});
const result = editor.parse('15/03/2025'); // { ok: true, value: '2025-03-15' }
`;

const isWeekend = (iso: string) => {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
};

export default {
  featureId: 'GRID-A14-F12',
  title: 'Date editor',
  description:
    'Type a date in the locale format or pick it from a calendar. The stored value is an ISO string or a Date.',
  expectedBehavior:
    'Typed dates use the locale format. Alt+ArrowDown opens the calendar. Dates outside the range are disabled and refused, and the stored value matches the chosen type.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDateEditor',
      description: 'Creates the date editor model.',
    },
    {
      kind: 'Field',
      name: 'editorParams.format',
      description: 'Token pattern, defaults to the locale short date.',
    },
    {
      kind: 'Field',
      name: 'editorParams.valueType',
      description:
        "'iso' stores YYYY-MM-DD, 'date' stores a local-midnight Date.",
    },
    {
      kind: 'Field',
      name: 'editorParams.min',
      description: 'Earliest date. editorParams.max is the latest.',
    },
    {
      kind: 'Field',
      name: 'editorParams.disabledDates',
      description: 'Predicate that disables days.',
    },
    {
      kind: 'Field',
      name: 'editorParams.firstDayOfWeek',
      description: '0 for Sunday to 6 for Saturday.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let locale = 'en-US';
    let valueType: DateValueType = 'iso';
    let min = '';
    let max = '';
    let weekends = false;
    let allowNull = false;
    const build = (): DateEditor => {
      const params: DateEditorParams = {
        locale,
        valueType,
        allowNull,
        ...(min ? { min } : {}),
        ...(max ? { max } : {}),
        ...(weekends ? { disabledDates: isWeekend } : {}),
      };
      return createDateEditor(params);
    };
    let editor = build();

    const data: Task[] = [
      ['Design review', '2025-03-03', '2025-03-14'],
      ['Build prototype', '2025-03-10', '2025-04-04'],
      ['Security audit', '2025-03-17', '2025-03-28'],
      ['Write docs', '2025-03-24', '2025-04-11'],
      ['Beta release', '2025-04-07', '2025-04-25'],
      ['Retrospective', '2025-04-28', '2025-05-02'],
    ].map(([task, start, due], i) => ({
      id: `t${i + 1}`,
      task: task as string,
      start: start as string,
      due: due as string,
    }));
    const shown = (value: unknown) => editor.fromStored(value) ?? '';
    const columns: readonly ColumnDef<Task>[] = [
      { id: 'task', field: 'task', header: 'Task', width: 200 },
      {
        id: 'start',
        field: 'start',
        header: 'Start',
        width: 140,
        valueFormatter: shown,
      },
      {
        id: 'due',
        field: 'due',
        header: 'Due',
        width: 140,
        valueFormatter: shown,
      },
    ];
    const demo = mountGridDemo<Task>(target, {
      data,
      columns,
      label: 'Tasks',
      editable: [],
      height: 280,
      gridOptions: {
        getRowId: (row) => row.id,
        defaultColDef: { sortable: true },
      },
    });

    demo.select(
      'Locale',
      [
        ['en-US', 'English (US)'],
        ['en-GB', 'English (UK)'],
        ['de-DE', 'German'],
        ['ja-JP', 'Japanese'],
      ],
      (value) => {
        locale = value;
        editor = build();
        demo.refresh();
        sync();
      },
      locale,
    );
    demo.select(
      'Value type',
      [
        ['iso', 'ISO string'],
        ['date', 'Date object'],
      ],
      (value) => {
        const previous = editor;
        valueType = value === 'date' ? 'date' : 'iso';
        const next = build();
        const convert = (v: string | Date | null) => {
          const iso = previous.fromStored(v);
          return iso === undefined ? v : next.toStored(iso);
        };
        demo.grid.setRows(
          demo.grid
            .getState()
            .rows.map((r) => ({
              ...r,
              start: convert(r.start),
              due: convert(r.due),
            })),
        );
        editor = next;
        demo.refresh();
        sync();
      },
      valueType,
    );
    demo.input('Minimum date', { type: 'date' }, (v) => {
      min = v;
      editor = build();
      sync();
    });
    demo.input('Maximum date', { type: 'date' }, (v) => {
      max = v;
      editor = build();
      sync();
    });
    demo.toggle('Disable weekends', false, (on) => {
      weekends = on;
      editor = build();
      sync();
    });
    demo.toggle('Allow empty', false, (on) => {
      allowNull = on;
      editor = build();
    });

    const box = demo.box('Date editor');
    const labelled = (text: string, control: HTMLElement) => {
      const label = doc.createElement('label');
      label.append(`${text} `, control);
      box.append(label);
    };
    const taskSelect = doc.createElement('select');
    for (const t of data) taskSelect.add(new Option(t.task, t.id));
    const fieldSelect = doc.createElement('select');
    fieldSelect.add(new Option('Due', 'due'));
    fieldSelect.add(new Option('Start', 'start'));
    const input = doc.createElement('input');
    input.type = 'text';
    input.setAttribute('aria-haspopup', 'dialog');
    input.setAttribute('aria-expanded', 'false');
    labelled('Task', taskSelect);
    labelled('Field', fieldSelect);
    labelled('Date input', input);
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    error.setAttribute('aria-label', 'Date error');
    const dialog = doc.createElement('div');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-label', 'Choose date');
    dialog.hidden = true;
    box.append(error, dialog);
    const stored = demo.output('Stored value', '', 'Stored value');

    const field = () => (fieldSelect.value === 'start' ? 'start' : 'due');
    const current = () => demo.grid.getRowNode(taskSelect.value)?.data[field()];
    const showError = (message: string) => {
      error.textContent = message;
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    };
    function sync() {
      const value = current();
      input.value = editor.formatDate(value);
      showError('');
      stored.value =
        value instanceof Date
          ? `${fieldSelect.selectedOptions[0]?.text ?? ''}: Date ${editor.fromStored(value) ?? ''} (local midnight)`
          : `${fieldSelect.selectedOptions[0]?.text ?? ''}: ${JSON.stringify(value)} (ISO string)`;
    }
    const apply = (value: string | Date | null) => {
      const node = demo.grid.getRowNode(taskSelect.value);
      if (!node) return;
      const rows = demo.grid.getState().rows.slice();
      rows[node.index] = { ...node.data, [field()]: value };
      demo.grid.setRows(rows);
      sync();
    };
    const commitText = () => {
      const result = editor.parse(input.value);
      if (!result.ok) return showError(result.message);
      apply(result.value);
    };

    let focusIso = '';
    const close = (restore: boolean) => {
      dialog.hidden = true;
      dialog.replaceChildren();
      input.setAttribute('aria-expanded', 'false');
      if (restore) input.focus();
    };
    const choose = (iso: string) => {
      const reason = editor.getDisabledReason(iso);
      if (reason) return showError('That date is not available');
      apply(editor.toStored(iso));
      close(true);
    };
    const draw = (focus: boolean) => {
      const [y, m] = focusIso.split('-').map(Number) as [number, number];
      const selected = editor.fromStored(current());
      const month = editor.getMonth(y, m, selected);
      const table = doc.createElement('div');
      table.setAttribute('role', 'grid');
      table.setAttribute('aria-label', month.label);
      const caption = doc.createElement('div');
      caption.textContent = month.label;
      caption.style.fontWeight = '600';
      const head = doc.createElement('div');
      head.setAttribute('role', 'row');
      head.style.display = 'grid';
      head.style.gridTemplateColumns = 'repeat(7, minmax(2.5rem, 1fr))';
      for (const w of month.weekdays) {
        const th = doc.createElement('div');
        th.setAttribute('role', 'columnheader');
        th.textContent = w.short;
        th.setAttribute('aria-label', w.long);
        head.append(th);
      }
      table.append(head);
      for (const week of month.weeks) {
        const tr = doc.createElement('div');
        tr.setAttribute('role', 'row');
        tr.style.display = 'grid';
        tr.style.gridTemplateColumns = 'repeat(7, minmax(2.5rem, 1fr))';
        for (const day of week) {
          const td = doc.createElement('div');
          td.setAttribute('role', 'gridcell');
          td.textContent = String(day.day);
          td.dataset.iso = day.iso;
          td.tabIndex = day.iso === focusIso ? 0 : -1;
          if (!day.inMonth) td.style.opacity = '0.5';
          for (const [k, v] of Object.entries(
            editor.getDayAria(day.iso, selected),
          ))
            td.setAttribute(k, String(v));
          td.addEventListener('click', () => choose(day.iso));
          tr.append(td);
        }
        table.append(tr);
      }
      table.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          return close(true);
        }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          return choose(focusIso);
        }
        const next = editor.moveFocus(focusIso, event.key, event.shiftKey);
        if (next === undefined) return;
        event.preventDefault();
        focusIso = next;
        draw(true);
      });
      dialog.replaceChildren(caption, table);
      if (focus)
        (table.querySelector('[tabindex="0"]') as HTMLElement | null)?.focus();
    };
    const open = () => {
      focusIso = editor.fromStored(current()) ?? editor.today();
      dialog.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      draw(true);
    };

    input.addEventListener('keydown', (event) => {
      if (editor.isOpenKey(event)) {
        event.preventDefault();
        open();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        commitText();
      } else if (event.key === 'Escape') close(false);
    });
    taskSelect.addEventListener('change', () => {
      close(false);
      sync();
    });
    fieldSelect.addEventListener('change', () => {
      close(false);
      sync();
    });
    sync();
  },
} satisfies Example;
