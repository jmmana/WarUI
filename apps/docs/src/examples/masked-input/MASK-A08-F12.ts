import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F12',
  'Token export and strict style policies',
  'Tokens export as CSS text; component styles are adopted style sheets, which strict style policies allow.',
  {
    fields: [[['mask', '999']]],
    setup: ([f], _, { library, report }) =>
      report(
        `${library.createMaskedInputTheme({ color: '#1d4ed8' }).css}\nadopted sheets: ${f!.shadowRoot!.adoptedStyleSheets?.length ?? 0}`,
      ),
    check: { expect: '--war-textbox-accent: #1d4ed8;' },
  },
);
