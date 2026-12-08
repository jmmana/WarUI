import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F11',
  'Scoped theming and inheritance',
  'A theme applies to one region, nested regions override only the tokens they change.',
  {
    fields: [[['mask', '999']]],
    wrapper: [
      ['data-war-theme', 'dark'],
      ['style', '--war-textbox-radius: 0'],
    ],
    readout: ([f]) =>
      f!.closest('[data-war-theme]')!.getAttribute('data-war-theme')!,
    check: { expect: 'dark' },
  },
);
