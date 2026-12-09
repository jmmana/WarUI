import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F12',
  'Headless split-button state, keyboard & ARIA engine (createSplitButtonController)',
  'The headless engine gives state, keys and ARIA attributes.',
  {
    setup: async ({ d, stage, log, button, el }) => {
      const { createSplitButtonController } =
        await import('@warlockcode/warui');
      const controller = createSplitButtonController({
        label: 'Save',
        items: [
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ],
      });
      d.remove();
      stage.append(
        el('div', 'No markup: state, keys and ARIA only.', { 'data-demo': '' }),
      );
      for (const key of ['ArrowDown', 'End', 'Escape'])
        button(key, () => {
          controller.onKeyDown(key);
          const { onClick, ...aria } = controller.getTriggerProps();
          void onClick;
          log({ ...controller.getState(), ...aria });
        });
    },
    code: "const { createSplitButtonController } = await import('@warlockcode/warui');\nconst controller = createSplitButtonController({ label: 'Save', items: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] });\nd.remove();\nstage.append(el('div', 'No markup: state, keys and ARIA only.', { 'data-demo': '' }));\nfor (const key of ['ArrowDown', 'End', 'Escape'])\n  button(key, () => { controller.onKeyDown(key); const { onClick, ...aria } = controller.getTriggerProps(); void onClick; log({ ...controller.getState(), ...aria }); });",
  },
);
