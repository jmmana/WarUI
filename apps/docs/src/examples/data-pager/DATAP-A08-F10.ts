import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { registerDataPagerAs } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F10',
    title: 'Portals and micro-frontends',
    description: 'A prefixed tag lets two copies live side by side.',
    expectedBehavior: 'Both pagers work independently.',
    controls: [choice('prefix', 'Prefix', 'acme', ['acme', 'shop'])],
    render(target, values) {
      dataPager(target, [['total', '95']]);
      const tag = registerDataPagerAs(String(values.prefix));
      const second = target.ownerDocument.createElement(tag);
      second.setAttribute('total', '40');
      target.append(second);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      note.textContent = `second tag: <${tag}>`;
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
