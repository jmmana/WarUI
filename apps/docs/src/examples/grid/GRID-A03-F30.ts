import { bindReactiveRows, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    const grid = createGrid<Task>({
      batching: 'sync',
      development: false,
      rows: [],
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 80 },
        { id: 'title', field: 'title', header: 'Title', width: 220 },
        { id: 'status', field: 'status', header: 'Status' },
      ],
      getRowId: (r) => r.id,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Task rows',
      height: 280,
    });
    const status = demo.output('Binding status', '', 'Binding');
    const commitInfo = demo.output('Commit count', 'Commits: 0', 'Commits');
    let commits = 0;
    let n = 3;
    const binding = bindReactiveRows(grid, {
      rows: [
        { id: 't1', title: 'Write spec', status: 'todo' },
        { id: 't2', title: 'Write demo', status: 'todo' },
        { id: 't3', title: 'Write tests', status: 'todo' },
      ],
      getRowId: (r) => r.id,
      onSummary: (text) => {
        status.value = text;
      },
      onBindingChange: (c) => {
        if (c.type === 'commit') commits += 1;
        commitInfo.value = `Commits: ${commits}`;
        demo.refresh();
      },
    });
    demo.refresh();
    const rows = binding.reactiveRows;
    demo.button('Push a row', () => {
      n += 1;
      rows.push({ id: `t${n}`, title: `Task ${n}`, status: 'todo' });
    });
    demo.button('Splice out the second row', () => {
      rows.splice(1, 1);
    });
    demo.button('Change status of the first row', () => {
      const first = rows[0];
      if (!first) return;
      binding.batch(() => {
        first.status = 'done';
        first.title = `${first.title} *`;
      });
    });
  },
} satisfies Example;
