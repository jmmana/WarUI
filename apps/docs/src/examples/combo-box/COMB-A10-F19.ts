import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F19',
  'Custom theme authoring and export',
  'Adjust tokens and export them as a CSS rule.',
  [],
  {
    actions: [
      [
        'Round',
        (box) => {
          box.style.setProperty('--war-radius-md', '999px');
        },
      ],
      [
        'Tall',
        (box) => {
          box.style.setProperty('--war-control-block-size', '3rem');
        },
      ],
      [
        'Export theme',
        (box) => `war-combo-box { ${box.getAttribute('style') ?? ''} }`,
      ],
    ],
  },
);
