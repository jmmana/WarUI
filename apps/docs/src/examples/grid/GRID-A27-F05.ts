import { mountCommandPalette } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `mountCommandPalette(container, kit, { entries, shortcut: "Mod+K" });`;

export default {
  featureId: 'GRID-A27-F05',
  title: 'Keyboard command palette (non-AI)',
  description:
    'A palette runs validated commands from the keyboard, with a configurable, conflict-checked shortcut.',
  expectedBehavior:
    'Ctrl or Cmd+K opens the palette; Enter runs the highlighted command; Escape closes it and restores focus.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mountCommandPalette',
      description: 'Combobox palette with schema-validated commands.',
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
    let calls = 0;
    let delay = 0;
    let confirmations = 0;
    void calls;
    void delay;
    void confirmations;
    const { grid, kit } = createCommandDemo({});
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const host = demo.box('Command palette');
    const last = demo.output('Last palette command', '', 'Palette');
    mountCommandPalette(host, kit, {
      entries: [
        {
          label: 'Sort by age (descending)',
          command: {
            op: 'sort',
            columns: [{ columnId: 'age', direction: 'desc' }],
          },
        },
        { label: 'Clear sorting', command: { op: 'clearSort' } },
        {
          label: 'Broken sample command',
          command: { op: 'sort', columns: [] },
        },
      ],
      onPaletteCommand: (i) => {
        last.value = `${i.label}: ${i.ok ? 'ok' : 'rejected'}`;
      },
    });
    demo.button('Open palette', () => {
      host.ownerDocument.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
      );
    });
  },
} satisfies Example;
