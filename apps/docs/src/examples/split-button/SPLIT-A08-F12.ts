import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F12',
  'Headless framework adapter compatibility for custom renderers',
  'The headless controller adapts to any renderer.',
  {
    setup: async ({ d, stage, log, button, el }) => {
      const { createSplitButtonController } =
        await import('@warlockcode/warui');
      const controller = createSplitButtonController({
        items: [{ id: 'a', label: 'Publish' }],
        onSelect: (item) => log(`selected ${item.id}`),
      });
      controller.subscribe((state) => log(state));
      d.remove();
      stage.append(
        el('div', 'A renderer of your own reads this state.', {
          'data-demo': '',
        }),
      );
      button('ArrowDown', () => controller.onKeyDown('ArrowDown'));
      button('Enter', () => controller.onKeyDown('Enter'));
    },
    code: "const { createSplitButtonController } = await import('@warlockcode/warui');\nconst controller = createSplitButtonController({ items: [{ id: 'a', label: 'Publish' }], onSelect: (item) => log(`selected ${item.id}`) });\ncontroller.subscribe((state) => log(state));\nd.remove();\nstage.append(el('div', 'A renderer of your own reads this state.', { 'data-demo': '' }));\nbutton('ArrowDown', () => controller.onKeyDown('ArrowDown'));\nbutton('Enter', () => controller.onKeyDown('Enter'));",
  },
);
