import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F12',
    title: 'Testing through the public API',
    description: 'Apply a dataset or use a named action supplied by the host.',
    expectedBehavior:
      'The log shows the resulting public state or action detail.',
    controls: [choice('helper', 'Helper', 'setData', ['setData', 'interact'])],
    api: [
      {
        kind: 'Function',
        name: 'setEmptyStateData',
        description:
          'Sets the binding and waits for the element update to finish.',
      },
      {
        kind: 'Function',
        name: 'interactWithEmptyState',
        description:
          'Clicks a public control and returns the synchronous WarEmptyState action detail.',
      },
    ],
    async render(target, { helper }) {
      const testing =
        await import('@warlockcode/warui/components/empty-state/testing');
      const view = await native(target);
      const control = target.ownerDocument.createElement('button');
      control.slot = 'actions';
      control.type = 'button';
      control.textContent = 'Create report';
      view.append(control);
      const output = panel(target, 'Helper log');
      if (helper === 'setData') {
        await testing.setEmptyStateData(view, { items: [], filtered: true });
        output.value = `State: ${view.dataset.state}`;
      } else {
        await view.updateComplete;
        output.value = JSON.stringify(
          testing.interactWithEmptyState(view, control),
        );
      }
    },
  },
  {
    html: `import { setEmptyStateData, interactWithEmptyState }
  from '@warlockcode/warui/components/empty-state/testing';

await setEmptyStateData(view, { items: [], filtered: true });
const action = interactWithEmptyState(view, screen.getByRole('button', { name: 'Create report' }));`,
  },
);
