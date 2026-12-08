import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F12',
  'Unstyled / custom-skinned pass-through mode (unstyled="true")',
  'unstyled removes the built-in surface so your parts styles start clean.',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.skin::part(base){border:2px dashed currentColor;padding:.5rem 1rem}.skin::part(action){border:2px dotted currentColor;padding:.25rem}',
        ),
      );
      d.unstyled = true;
      d.classList.add('skin');
      button('Toggle unstyled', () => {
        d.unstyled = !d.unstyled;
      });
    },
    code: "stage.append(el('style', '.skin::part(base){border:2px dashed currentColor;padding:.5rem 1rem}.skin::part(action){border:2px dotted currentColor;padding:.25rem}'));\nd.unstyled = true;\nd.classList.add('skin');\nbutton('Toggle unstyled', () => { d.unstyled = !d.unstyled; });",
  },
);
