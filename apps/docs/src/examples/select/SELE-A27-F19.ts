import { selectDomDriver } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F19',
  'Portal-aware locators',
  'The panel is found through aria-controls wherever it lives.',
  {
    attributes: [['label', 'Portal-aware locators']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, host) => {
      const target = document.createElement('div');
      host.append(target);
      void Promise.resolve(
        (() => {
          target.innerHTML =
            '<button role="combobox" aria-controls="po3-lb"></button>';
          const lb = document.createElement('ul');
          lb.id = 'po3-lb';
          lb.innerHTML = '<li role="option">A</li>';
          document.body.append(lb);
          const n = selectDomDriver(target).options().length;
          lb.remove();
          return `portaled panel found, ${n} option`;
        })(),
      ).then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
