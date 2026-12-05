import { bindReactiveRows, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

interface Task {
  id: string;
  title: string;
  status: string;
}

const source = `const binding = bindReactiveRows(grid, {
  rows: tasks,
  getRowId: (r) => r.id,
  onBindingChange: (c) => console.log(c.type),
  onSummary: (text) => liveRegion.textContent = text,
});
const rows = binding.reactiveRows; // share this reference with other panels
rows.push({ id: 't4', title: 'New', status: 'todo' });
binding.batch(() => { rows[0].title = 'Renamed'; rows[0].status = 'done'; });`;

export default {
  featureId: 'GRID-A03-F30',
  title: 'Reactive local array binding',
  description:
    'Mutate an observable array and its rows from anywhere; the grid receives batched keyed updates.',
  expectedBehavior:
    'Push and splice insert or remove the expected keyed rows. Assigning two fields in one batch publishes one commit. Structural changes are announced politely.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'observeRows',
      description: 'Returns an observable array and commit controls.',
    },
    {
      kind: 'Property',
      name: 'reactiveRows',
      description: 'The observable array to mutate.',
    },
    {
      kind: 'Event',
      name: 'onBindingChange',
      description: 'attached, commit, replaced and disposed.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const grid = createGrid<Task>({
      batching: 'sync',
      development: false,
      rows: [],
      columns: [
        { id: 'title', field: 'title' },
        { id: 'status', field: 'status' },
      ],
      getRowId: (r) => r.id,
    });
    const list = make(doc, 'ul', '', 'Task rows');
    const status = make(doc, 'p', '', 'Binding status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const commitInfo = make(doc, 'p', '', 'Commit count');
    let commits = 0;
    let n = 3;
    const render = () => {
      list.textContent = '';
      for (const r of grid.getState().rows) {
        const li = make(doc, 'li', `${r.id}: ${r.title} (${r.status})`);
        list.append(li);
      }
      commitInfo.textContent = `Commits: ${commits}`;
    };
    const binding = bindReactiveRows(grid, {
      rows: [
        { id: 't1', title: 'Write spec', status: 'todo' },
        { id: 't2', title: 'Write demo', status: 'todo' },
        { id: 't3', title: 'Write tests', status: 'todo' },
      ],
      getRowId: (r) => r.id,
      onSummary: (text) => {
        status.textContent = text;
      },
      onBindingChange: (c) => {
        if (c.type === 'commit') commits += 1;
        render();
      },
    });
    render();
    const rows = binding.reactiveRows;
    target.append(
      btn(doc, 'Push a row', () => {
        n += 1;
        rows.push({ id: `t${n}`, title: `Task ${n}`, status: 'todo' });
      }),
      btn(doc, 'Splice out the second row', () => {
        rows.splice(1, 1);
      }),
      btn(doc, 'Change status of the first row', () => {
        const first = rows[0];
        if (!first) return;
        binding.batch(() => {
          first.status = 'done';
          first.title = `${first.title} *`;
        });
      }),
      list,
      commitInfo,
      status,
    );
  },
} satisfies Example;
