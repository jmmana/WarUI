import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst last = c.demo.code('Last event payload');\nc.layout.subscribe((event) => (last.textContent = JSON.stringify(event, null, 1)));\nconst column = c.picker('Column');\nc.demo.button('Resize', () => c.layout.resize(column.value, c.layout.get(column.value).width + 30));\nc.demo.button('Pin', () => c.layout.pin(column.value, 'left'));\nc.demo.button('Hide', () => c.layout.setVisible([column.value], false));";

export default {
  featureId: 'GRID-A08-F21',
  title: 'Column State Events',
  description:
    'A unified set of events reports every column change, with a consistent payload that includes source and finished flags. Applications can then persist state, sync URLs or log analytics reliably.',
  expectedBehavior:
    'Every resize, move, pin, visibility change and group open or close produces a typed event. Intermediate drag events have finished=false. Exactly one finished=true event fires per user gesture.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'event:columnStateChanged',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'payload.type',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'payload.columns',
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
    const c = mountColumnDemo(target);
    const last = c.demo.code('Last event payload');
    c.layout.subscribe(
      (event) => (last.textContent = JSON.stringify(event, null, 1)),
    );
    const column = c.picker('Column');
    c.demo.button('Resize', () =>
      c.layout.resize(column.value, c.layout.get(column.value).width + 30),
    );
    c.demo.button('Pin', () => c.layout.pin(column.value, 'left'));
    c.demo.button('Hide', () => c.layout.setVisible([column.value], false));
  },
} satisfies Example;
