import { selectOverlayStack } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F24',
  'Nested overlay layering inside dialogs and drawers',
  'Escape closes only the panel, then the dialog.',
  {
    attributes: [
      ['label', 'Nested overlay layering inside dialogs and drawers'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const s = selectOverlayStack();
        s.push('dialog', () => undefined);
        s.push('panel', () => undefined);
        return [s.dismiss(), s.dismiss(), s.depth].join(', ');
      })(),
  },
);
