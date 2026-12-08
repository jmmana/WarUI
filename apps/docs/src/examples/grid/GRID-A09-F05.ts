import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let say = (_: string) => {};\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {\n  announce: (message) => say(message),\n});\nconst status = demo.output('Sort announcement', 'Focus a header and press Enter', 'Screen reader');\nsay = (message) => (status.textContent = message);\ndemo.button('Clear sort', () => sort.clearSort());";

export default {
  featureId: 'GRID-A09-F05',
  title: 'Keyboard Sorting and Screen-Reader Announcements',
  description:
    'Sorting is fully usable from the keyboard. Enter or Space on a focused header cycles the sort, Shift+Enter adds the column to a multi-sort, and an optional shortcut clears all sorting. Every sort change is announced through a polite live region with localisable message templates.',
  expectedBehavior:
    'Enter on a focused header cycles the sort, Shift+Enter adds it, and the announcement region reads the result.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'announce',
      description: 'Receives the message of every sort change.',
    },
    { kind: 'Method', name: 'clearSort', description: 'Removes every sort.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let say = (_: string) => {};
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      announce: (message) => say(message),
    });
    const status = demo.output(
      'Sort announcement',
      'Focus a header and press Enter',
      'Screen reader',
    );
    say = (message) => (status.textContent = message);
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
