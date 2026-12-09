import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createAiDemo, pretty } from './_demo/ai-demo.js';

const source = `assistant.preview(ast);\nassistant.editChip("filter:0", { value: 50 });\nawait assistant.applyPreview();`;

export default {
  featureId: 'GRID-A27-F15',
  title: 'Editable AST preview before apply',
  description:
    'Preview the translated query, edit its chips, then apply it as one undoable step.',
  expectedBehavior:
    'The preview changes nothing until Apply; an edited chip updates the estimate; Undo reverts the whole step.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'assistant.preview',
      description:
        'Shows chips and an estimate without touching committed state.',
    },
    {
      kind: 'Function',
      name: 'assistant.applyPreview',
      description: 'One undoable journal entry.',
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
    const { grid, kit, provider, assistant, getFilters } = createAiDemo({
      scopes: ['view:write'],
    });
    const demo = mountGridDemo(target, { grid });
    void [pretty, provider, assistant, getFilters, kit];
    const chips = demo.output('Preview chips', 'No preview', 'Preview');
    const estimate = demo.output('Preview estimate', '', 'Preview');
    const journal = demo.output('Journal entries', '0', 'Preview');
    const show = () => {
      const p = assistant.getPreview();
      chips.value = p ? p.chips.map((c) => c.label).join(' | ') : 'No preview';
      estimate.value = p
        ? `${p.estimate.matchingRows} of ${p.estimate.totalRows}`
        : '';
      journal.value = String(kit.commands.getJournal().length);
    };
    demo.button('Preview: age over 40 and sort by name', () => {
      const t = assistant.translate('age over 40 and sort by name');
      if (t.ok) assistant.preview(t.ast);
      show();
    });
    demo.button('Raise age filter to 50', () => {
      assistant.editChip('filter:0', { value: 50 });
      show();
    });
    demo.button('Apply preview', async () => {
      await assistant.applyPreview();
      show();
    });
    demo.button('Discard preview', () => {
      assistant.discardPreview();
      show();
    });
    demo.button('Undo', () => {
      kit.commands.undo();
      show();
    });
  },
} satisfies Example;
