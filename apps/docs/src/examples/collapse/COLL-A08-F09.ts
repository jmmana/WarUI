import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample({
  featureId: 'COLL-A08-F09',
  title: 'Data adapter round trips',
  description:
    'Map a flat row, a nested response or a boolean to the same component binding.',
  expectedBehavior:
    'All shapes display the same panel. The round trip keeps the selected shape and its other fields.',
  controls: [choice('adapter', 'Adapter', 'row', ['row', 'nested', 'flag'])],
  api: [
    {
      kind: 'Function',
      name: 'collapseRecordAdapter',
      description: 'Maps named fields of a flat row and keeps the others.',
    },
    {
      kind: 'Function',
      name: 'collapseDataAdapter',
      description:
        'Maps any shape through caller-supplied immutable read and write functions.',
    },
    {
      kind: 'Function',
      name: 'collapseBooleanAdapter',
      description: 'Maps a nullable boolean.',
    },
  ],
  async render(target, { adapter }) {
    const {
      applyCollapseBinding,
      collapseBooleanAdapter,
      collapseDataAdapter,
      collapseRecordAdapter,
    } = await import('@warlockcode/warui/components/collapse/framework');
    const view = await native(target);
    const output = panel(target, 'Round-tripped data');
    if (adapter === 'nested') {
      const source = { page: 1, ui: { shown: true, title: 'Nested' } };
      const mapping = collapseDataAdapter<typeof source>(
        (data) => ({ open: data.ui.shown, label: data.ui.title }),
        (data, model) => ({
          ...data,
          ui: {
            shown: model.open ?? data.ui.shown,
            title: model.label ?? data.ui.title,
          },
        }),
      );
      applyCollapseBinding(view, mapping.toModel(source));
      output.value = JSON.stringify(mapping.fromModel({ open: false }, source));
    } else if (adapter === 'flag') {
      const mapping = collapseBooleanAdapter();
      applyCollapseBinding(view, mapping.toModel(true));
      output.value = JSON.stringify(mapping.fromModel({ open: false }, true));
    } else {
      const source = { id: 7, expanded: 'true', title: 'Row' };
      const mapping = collapseRecordAdapter<typeof source>({
        open: 'expanded',
        label: 'title',
      });
      applyCollapseBinding(view, mapping.toModel(source));
      output.value = JSON.stringify(mapping.fromModel({ open: false }, source));
    }
  },
});
