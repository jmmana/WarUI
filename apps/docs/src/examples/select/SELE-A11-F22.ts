import { selectOverlayStack } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F22',
  'Nested overlay coordination',
  'A shared stack decides which layer handles a dismissal.',
  {
    attributes: [['label', 'Nested overlay coordination']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const s = selectOverlayStack();
        s.push('dialog', () => undefined);
        s.push('panel', () => undefined);
        return `outside click closes ${s.outsideClick('dialog')}, then top is ${s.top}`;
      })(),
  },
);
