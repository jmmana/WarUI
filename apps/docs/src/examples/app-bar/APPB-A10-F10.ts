import { warAppBarBundle, type WarAppBarModule } from '@warlockcode/warui';
import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A10-F10',
  'Tree-shakeable modular entry points',
  'Optional modules are added to the bundle only when selected.',
  {
    setup: ({ button, log }) => {
      const chosen = new Set<WarAppBarModule>();
      const report = () => {
        const b = warAppBarBundle([...chosen]);
        log(`${b.modules.join(' + ')}: ${b.bytes} bytes gzip`);
      };
      for (const m of [
        'autocomplete-search',
        'mega-menu',
        'scroll-spy',
      ] as const)
        button(`Toggle ${m}`, () => {
          if (!chosen.delete(m)) chosen.add(m);
          report();
        });
      report();
    },
  },
);
