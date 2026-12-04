import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample({
  featureId: 'COLL-A08-F12',
  title: 'Testing through the public API',
  description:
    'Apply data, operate the trigger like a user or read the accessible state.',
  expectedBehavior: 'The log shows the resulting public state or request.',
  controls: [
    choice('helper', 'Helper', 'setData', ['setData', 'interact', 'readState']),
  ],
  api: [
    {
      kind: 'Function',
      name: 'setCollapseData',
      description: 'Sets the binding and waits for the element to update.',
    },
    {
      kind: 'Function',
      name: 'interactWithCollapse',
      description:
        'Operates the trigger and returns the requested change detail.',
    },
    {
      kind: 'Function',
      name: 'readCollapseState',
      description: 'Reads expanded, disabled and the accessible name.',
    },
  ],
  async render(target, { helper }) {
    const testing =
      await import('@warlockcode/warui/components/collapse/testing');
    const view = await native(target);
    const output = panel(target, 'Helper log');
    await view.updateComplete;
    if (helper === 'setData') {
      await testing.setCollapseData(view, { open: true, label: 'Opened' });
      output.value = JSON.stringify(testing.readCollapseState(view));
    } else if (helper === 'interact') {
      output.value = JSON.stringify(testing.interactWithCollapse(view));
    } else {
      output.value = JSON.stringify(testing.readCollapseState(view));
    }
  },
});
