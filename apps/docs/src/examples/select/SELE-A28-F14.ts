import { selectDeprecations } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F14',
  'Deprecation warnings with migration hints',
  'One warning per prop, with the replacement and a codemod.',
  {
    attributes: [['label', 'Deprecation warnings with migration hints']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const w = selectDeprecations({
          size: {
            use: 'density',
            removeIn: '2.0',
            codemod: 'npx war-codemod size',
          },
        });
        return JSON.stringify([w('size'), w('size') ?? 'silent']);
      })(),
  },
);
