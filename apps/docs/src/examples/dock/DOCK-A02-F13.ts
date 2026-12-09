import type { Example } from '../../lib/examples.js';
import { keyboardResize, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { keyboardResize, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const keys = input as { key: string; shift: boolean }[];\n  let sizes = [0.5, 0.5];\n  return keys.map((k) => {\n    sizes = keyboardResize(k.key, k.shift, sizes, 0, { constraints: [{ min: 0.1 }, { min: 0.1 }] }).sizes;\n    return { ...k, sizes };\n  });\n}\n";

const initial: unknown = [
  {
    key: 'ArrowRight',
    shift: false,
  },
  {
    key: 'ArrowRight',
    shift: true,
  },
  {
    key: 'ArrowLeft',
    shift: true,
  },
  {
    key: 'Home',
    shift: false,
  },
  {
    key: 'End',
    shift: false,
  },
];

function run(input: unknown): unknown {
  const keys = input as { key: string; shift: boolean }[];
  let sizes = [0.5, 0.5];
  return keys.map((k) => {
    sizes = keyboardResize(k.key, k.shift, sizes, 0, {
      constraints: [{ min: 0.1 }, { min: 0.1 }],
    }).sizes;
    return { ...k, sizes };
  });
}

export default {
  featureId: 'DOCK-A02-F13',
  title: 'Keyboard resizing of focused splitters',
  description:
    'Arrow keys resize a focused splitter by a small step, Shift by a large step, Home and End jump to the limits.',
  expectedBehavior:
    'Run presses a sequence of keys and shows the sizes after each one.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'keyboardResize',
      type: '(key, shiftKey, sizes, index, options?) => { sizes, handled }',
      description: 'Options: orientation, dir, step, largeStep, constraints.',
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
    lab(target, { input: initial, run });
  },
} satisfies Example;
