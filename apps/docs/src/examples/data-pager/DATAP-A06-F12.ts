import {
  button,
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { exportDataPagerTokens } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'exportDataPagerTokens() lists the current token values; styles accept a CSP nonce.',
    expectedBehavior: 'A token list is shown.',
    controls: [choice('format', 'Format', 'css', ['css', 'json', 'text'])],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      pager.style.setProperty('--war-data-pager-gap', '12px');
      const out = target.ownerDocument.createElement('pre');
      target.append(out);
      button(target, 'Export tokens', () => {
        out.textContent = exportDataPagerTokens(
          pager,
          values.format as 'css' | 'json' | 'text',
        );
      });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
