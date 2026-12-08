import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const triggers = new Set<'typing' | 'enter' | 'f2' | 'doubleClick' | 'singleClick'>(['enter', 'doubleClick']);\nconst e = mountEditDemo(target, { triggers: () => [...triggers] });\nfor (const name of ['typing', 'enter', 'f2', 'doubleClick', 'singleClick'] as const)\n  e.demo.toggle(name, triggers.has(name), (on) => (on ? triggers.add(name) : triggers.delete(name)));";

export default {
  featureId: 'GRID-A14-F02',
  title: 'Configurable Edit Triggers',
  description:
    'Controls which user actions start an edit: typing a character, Enter, F2, double-click or a single click. Different apps need different triggers. Data-entry apps want single click or type-to-edit, while review apps want only an explicit F2 or double-click.',
  expectedBehavior:
    'Only the checked triggers open an editor. With typing enabled, pressing a printable key on a focused cell opens the editor seeded with that character. The toggle decides whether the character replaces the value or is appended to it. F2 opens the editor with the caret at the end. Enter opens the editor with all text selected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editTriggers: ('typing'|'enter'|'f2'|'doubleClick'|'singleClick')[]",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].editTriggers',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'typingReplacesValue',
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
    const triggers = new Set<
      'typing' | 'enter' | 'f2' | 'doubleClick' | 'singleClick'
    >(['enter', 'doubleClick']);
    const e = mountEditDemo(target, { triggers: () => [...triggers] });
    for (const name of [
      'typing',
      'enter',
      'f2',
      'doubleClick',
      'singleClick',
    ] as const)
      e.demo.toggle(name, triggers.has(name), (on) =>
        on ? triggers.add(name) : triggers.delete(name),
      );
  },
} satisfies Example;
