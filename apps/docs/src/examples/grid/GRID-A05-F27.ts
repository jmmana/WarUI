import { createProjectionPlanner } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const planner = createProjectionPlanner({ columns, requiredFields: ["id"] });
planner.onProjectionChange(({ added }) => refetch(added));
planner.setVisibleColumns(["name", "amount"]);`;

export default {
  featureId: 'GRID-A05-F27',
  title: 'Visibility-driven field projection',
  description:
    'The projection planner derives requested fields from visible columns and declared dependencies.',
  expectedBehavior:
    'Hiding a column drops its field unless identity or a dependency needs it; revealing it reports the fields to refetch.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createProjectionPlanner',
      description:
        'Opt-in planner with requiredFields and renderer dependencies.',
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
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const columns = [
      { id: 'Id', field: 'id' },
      { id: 'Name', field: 'name' },
      { id: 'Age', field: 'age' },
      { id: 'Company', field: 'company', dependsOn: ['id'] },
      { id: 'Registered', field: 'registered' },
      { id: 'Email', field: 'email', dependsOn: ['name'] },
    ];
    const planner = createProjectionPlanner({
      columns,
      requiredFields: ['id'],
    });
    const fields = demo.output(
      'Projected fields',
      planner.getProjectedFields().join(','),
      'Projection',
    );
    const log = demo.log('Projection changes');
    const visible = new Set(columns.map((c) => c.id));
    planner.onProjectionChange((c) => {
      fields.value = c.fields.join(',');
      log.add(
        `added: ${c.added.join(',') || '-'} removed: ${c.removed.join(',') || '-'}`,
      );
    });
    for (const col of ['Age', 'Company', 'Email'])
      demo.toggle(`Show ${col}`, true, (on) => {
        if (on) visible.add(col);
        else visible.delete(col);
        planner.setVisibleColumns([...visible]);
      });
  },
} satisfies Example;
