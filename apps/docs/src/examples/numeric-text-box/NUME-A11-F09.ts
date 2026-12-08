import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A11-F09',
  'Resize and container responsiveness',
  'Extras hide when the field gets narrow.',
  {
    fields: [
      [
        ['label', 'Resizable'],
        ['resize-mode', 'fluid'],
        ['min-size', '260'],
        ['show-spinners', true],
        ['start-adornment', '$'],
        ['value', '5'],
      ],
    ],
    actions: [
      [
        'Narrow',
        (f) => {
          f[0]!.style.width = '200px';
        },
      ],
      [
        'Wide',
        (f) => {
          f[0]!.style.width = '360px';
        },
      ],
    ],
  },
);
