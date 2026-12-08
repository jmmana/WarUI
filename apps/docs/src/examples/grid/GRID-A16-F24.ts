import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target);\n    const log = demo.log('Grouping events');\n    let locked = false;\n    kit.on('groupingChanged', (event) => {\n      if (locked) event.preventDefault();\n      log.add(`groupingChanged to ${event.groupBy.join(', ')}${locked ? ' (cancelled)' : ''}`);\n    });\n    kit.on('groupExpandedChanged', (e) => log.add(`groupExpandedChanged ${e.path?.join(' / ') ?? 'all'}`));\n    demo.toggle('Lock grouping', false, (on) => (locked = on));\n    demo.button('Group by product', () => kit.setGroupBy(['product']));\n    demo.button('Scroll to West / Diego', () => {\n      const index = kit.revealGroup(['West', 'Diego']);\n      if (index >= 0) demo.view.scrollToRow(index);\n    });\n    demo.button('Count groups', () => {\n      let count = 0;\n      kit.forEachGroup(() => count++);\n      log.add(`forEachGroup visited ${count} groups`);\n    });";

export default {
  featureId: 'GRID-A16-F24',
  title: 'Grouping events and programmatic API',
  description:
    'A complete set of grouping events and methods lets applications react to and drive grouping, such as syncing with external filters, analytics opt-ins or custom toolbars. Group nodes can also be navigated programmatically.',
  expectedBehavior:
    'Drive grouping from code and watch the events; the lock cancels any regrouping.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'events.groupingChanged',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'events.groupExpandedChanged',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'events.groupRowClick',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.getGroupNode(path)',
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
    const log = demo.log('Grouping events');
    let locked = false;
    kit.on('groupingChanged', (event) => {
      if (locked) event.preventDefault();
      log.add(
        `groupingChanged to ${event.groupBy.join(', ')}${locked ? ' (cancelled)' : ''}`,
      );
    });
    kit.on('groupExpandedChanged', (e) =>
      log.add(`groupExpandedChanged ${e.path?.join(' / ') ?? 'all'}`),
    );
    demo.toggle('Lock grouping', false, (on) => (locked = on));
    demo.button('Group by product', () => kit.setGroupBy(['product']));
    demo.button('Scroll to West / Diego', () => {
      const index = kit.revealGroup(['West', 'Diego']);
      if (index >= 0) demo.view.scrollToRow(index);
    });
    demo.button('Count groups', () => {
      let count = 0;
      kit.forEachGroup(() => count++);
      log.add(`forEachGroup visited ${count} groups`);
    });
  },
} satisfies Example;
