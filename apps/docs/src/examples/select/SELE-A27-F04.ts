import { SelectPageObject, selectDomDriver } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F04',
  'Exported page object for basic interactions',
  'Open, select by label or value, read the value.',
  {
    attributes: [['label', 'Exported page object for basic interactions']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, host) => {
      const target = document.createElement('div');
      host.append(target);
      void Promise.resolve(
        (() => {
          target.innerHTML =
            '<button role="combobox" aria-expanded="false" aria-controls="po-lb"></button><ul id="po-lb"><li role="option" data-value="a" aria-selected="false">Alpha</li></ul>';
          const t = target.querySelector('button') as HTMLElement;
          t.addEventListener('click', () =>
            t.setAttribute('aria-expanded', 'true'),
          );
          target
            .querySelectorAll('li')
            .forEach((li) =>
              li.addEventListener('click', () =>
                li.setAttribute('aria-selected', 'true'),
              ),
            );
          const po = new SelectPageObject(selectDomDriver(target));
          po.selectByLabel('Alpha');
          return `open=${po.isOpen} selected=${po.selected()}`;
        })(),
      ).then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
