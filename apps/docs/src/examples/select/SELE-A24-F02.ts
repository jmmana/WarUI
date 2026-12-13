import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F02',
  'Compact In-Cell Rendering',
  'The unstyled attribute removes padding and borders for fixed-height rows.',
  {
    attributes: [['label', 'Compact In-Cell Rendering']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      element.toggleAttribute('unstyled', true);
      void (element.updateComplete as Promise<unknown>).then(() => {
        check(
          target,
          'unstyled reflects to the property',
          element.unstyled === true,
        );
        element.toggleAttribute('unstyled', false);
        check(
          target,
          'removing the attribute restores styling',
          element.unstyled === false,
        );
      });
    },
  },
);
