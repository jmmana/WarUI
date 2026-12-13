import { selectStream } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F19',
  'Streaming SSR and async options',
  'A skeleton streams first, resolved options after.',
  {
    attributes: [['label', 'Streaming SSR and async options']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void (async () => {
        const chunks: string[] = [];
        for await (const c of selectStream(Promise.resolve(['One', 'Two'])))
          chunks.push(c);
        return chunks.join(' then ');
      })().then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
