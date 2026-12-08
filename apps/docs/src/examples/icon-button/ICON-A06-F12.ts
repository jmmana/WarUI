import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import { exportIconButtonTokens } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'exportIconButtonTokens() lists every token as text; styling uses only CSSOM and adopted sheets, and nonce is read through iconButtonStyleNonce().',
    expectedBehavior: 'A token list is shown.',
    controls: [choice('format', 'Format', 'css', ['css', 'json', 'text'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Like', [['icon', 'heart']]);
      const pre = doc.createElement('pre');
      const run = doc.createElement('button');
      run.textContent = 'Export';
      run.addEventListener('click', () => {
        pre.textContent = exportIconButtonTokens(
          btn,
          v.format as 'css' | 'json' | 'text',
        );
      });
      target.append(row(doc, btn, run), pre);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
    ]),
);
