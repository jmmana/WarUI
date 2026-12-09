import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `kit.commands.undo();
kit.commands.getJournal();`;

export default {
  featureId: 'GRID-A27-F10',
  title: 'Command journal and undo',
  description:
    'Every command is journaled; undo and redo restore exact prior state, and the journal never goes to a provider.',
  expectedBehavior:
    'Sort, resize and rename can each be undone; the journal respects its limit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'commands.undo',
      description: 'Restores the exact prior state.',
    },
    {
      kind: 'Function',
      name: 'commands.getJournal',
      description: 'Lists entries; never part of provider context.',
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
    const { grid, kit } = createCommandDemo({ commands: { journalLimit: 3 } });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const journal = demo.output('Journal', '', 'Journal');
    const show = () => {
      journal.value =
        kit.commands
          .getJournal()
          .map((e) => e.label)
          .join(' | ') || 'empty';
    };
    kit.on('journalChange', show);
    demo.button('Sort by age', () => {
      void kit.commands.execute({
        op: 'sort',
        columns: [{ columnId: 'age', direction: 'desc' }],
      });
    });
    demo.button('Widen name column', () => {
      void kit.commands.execute({
        op: 'setColumnWidth',
        columnId: 'name',
        width: 300,
      });
    });
    demo.button('Rename person 1', () => {
      void kit.commands.execute({
        op: 'updateCells',
        edits: [{ rowId: '1', columnId: 'name', value: 'Edited' }],
      });
    });
    demo.button('Undo', () => {
      kit.commands.undo();
      show();
    });
    demo.button('Redo', () => {
      kit.commands.redo();
      show();
    });
    show();
  },
} satisfies Example;
