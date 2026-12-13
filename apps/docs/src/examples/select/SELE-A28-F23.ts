import { selectAudit } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F23',
  'Local accessibility check panel',
  'Rules run in the browser, offline.',
  {
    attributes: [['label', 'Local accessibility check panel']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, host) => {
      const target = document.createElement('div');
      host.append(target);
      void Promise.resolve(
        (() => {
          target.innerHTML =
            '<button role="combobox"></button><ul><li role="option">x</li></ul>';
          return JSON.stringify(selectAudit(target));
        })(),
      ).then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
