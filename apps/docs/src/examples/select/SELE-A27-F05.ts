import { selectDomDriver } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F05',
  'Runner-agnostic harness adapters',
  'The driver needs only the DOM.',
  {
    attributes: [['label', 'Runner-agnostic harness adapters']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void Promise.resolve(
        `driver finds trigger: ${selectDomDriver(document).trigger() === null ? 'none on this page' : 'yes'}; listbox: ${selectDomDriver(document).listbox() === null}`,
      ).then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
