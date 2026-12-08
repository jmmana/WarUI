import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target);\n    const out = demo.code('Saved state');\n    let saved = JSON.stringify(kit.getState());\n    out.textContent = saved;\n    demo.button('Save', () => (out.textContent = saved = JSON.stringify(kit.getState())));\n    demo.button('Group by product', () => kit.setGroupBy(['product']));\n    demo.button('Restore', () => kit.setState(JSON.parse(saved) as ReturnType<typeof kit.getState>));";

export default {
  featureId: 'GRID-A16-F23',
  title: 'Grouping state save and restore',
  description:
    'The grouping configuration, the expanded paths and the group sort can be serialized and restored, for example from local storage or a URL, so users can return to the same view.',
  expectedBehavior:
    'Save the grouping, expanded groups and group order, change the view, then restore it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.getGroupingState',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.setGroupingState',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.stateKey',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'events.groupingStateChanged',
      description: 'Specified surface; shown here with the headless kit.',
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
    const { kit, demo } = mountGroupingDemo(target);
    const out = demo.code('Saved state');
    let saved = JSON.stringify(kit.getState());
    out.textContent = saved;
    demo.button(
      'Save',
      () => (out.textContent = saved = JSON.stringify(kit.getState())),
    );
    demo.button('Group by product', () => kit.setGroupBy(['product']));
    demo.button('Restore', () =>
      kit.setState(JSON.parse(saved) as ReturnType<typeof kit.getState>),
    );
  },
} satisfies Example;
