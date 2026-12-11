import { selectAudit } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F14',
  'Live automated accessibility audit',
  'A local rule engine lists violations per state.',
  {
    attributes: [['label', 'Live automated accessibility audit']],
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
