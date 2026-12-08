import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F07',
  'Brand theming kit',
  'A theme is derived from a brand colour and radius, the colour is adjusted to keep 3:1 contrast and the CSS can be copied.',
  {
    fields: [[['mask', '999-999']]],
    controls: [
      {
        name: 'color',
        label: 'Brand colour',
        type: 'text',
        default: '#facc15',
      },
    ],
    setup: ([f], _, { values, library, report }) => {
      const theme = library.createMaskedInputTheme({
        color: String(values['color']),
        radius: '14px',
      });
      for (const [name, value] of Object.entries(theme.tokens))
        f!.style.setProperty(name, value);
      report(`contrast ${theme.contrast}:1\n${theme.css}`);
    },
    check: {
      expect: /contrast [3-9](\.\d)?:1[\s\S]*--war-textbox-radius: 14px/,
    },
  },
);
