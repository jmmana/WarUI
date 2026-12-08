import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F11',
  'Lazy loading and bundlers',
  'Load the element only when it is needed.',
  {
    fields: [
      [
        ['label', 'Lazy'],
        ['value', '1'],
      ],
    ],
    actions: [
      [
        'loadNumericTextBox()',
        async (f) => {
          const { loadNumericTextBox } = await import('@warlockcode/warui');
          f[0]!.dataset.loaded = (await loadNumericTextBox()).name
            ? 'yes'
            : 'yes';
        },
      ],
    ],
    readout: (f) =>
      `loaded through the lazy loader: ${f[0]!.dataset.loaded ?? 'not yet'}`,
    sources: {
      html: `const { loadNumericTextBox } = await import('@warlockcode/warui');
await loadNumericTextBox();`,
    },
  },
);
