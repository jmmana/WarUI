import { drawerDemo } from '../../lib/drawer-example.js';

const message = (text: string) =>
  [
    text,
    (drawer: { heading: string }) => {
      drawer.heading = text;
    },
  ] as const;

export default drawerDemo({
  id: 'DRAW-A10-F15',
  title: 'Content-based direction detection',
  description:
    'With dir="auto" and direction-source="content", the first strong character of the heading decides the direction.',
  expected:
    'Pick a message: Hebrew and Arabic flip the panel to rtl, English to ltr; digits and punctuation are skipped. A direction-change event is logged.',
  attributes: [
    ['dir', 'auto'],
    ['direction-source', 'content'],
    ['placement', 'start'],
    ['heading', 'Hello'],
  ],
  actions: [message('שלום עולם'), message('Hello world'), message('123 مرحبا')],
  setup: (drawer, log) =>
    drawer.addEventListener('war-direction-change', (event) =>
      log(`direction ${(event as CustomEvent).detail.direction}`),
    ),
});
