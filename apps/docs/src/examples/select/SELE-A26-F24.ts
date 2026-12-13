import { selectCreateController } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F24',
  'Virtualization adapter for headless listbox',
  'Option props carry size and position for any virtualizer.',
  {
    attributes: [['label', 'Virtualization adapter for headless listbox']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({
          items: Array.from({ length: 5000 }, (_, i) => `Row ${i}`),
        });
        return JSON.stringify(c.getOptionProps(4200));
      })(),
  },
);
