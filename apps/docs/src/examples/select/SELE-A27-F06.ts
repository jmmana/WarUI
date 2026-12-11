import { SelectPageObject, selectDomDriver } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F06',
  'Multi-select and chip harness methods',
  'Toggle options, read chips and remove one.',
  {
    attributes: [['label', 'Multi-select and chip harness methods']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, host) => {
      const target = document.createElement('div');
      host.append(target);
      void Promise.resolve(
        (() => {
          target.innerHTML =
            '<button role="combobox" aria-expanded="true" aria-controls="po2-lb"></button><span data-testid="c-chip">Ana<b data-testid="c-chip-remove"></b></span><ul id="po2-lb"></ul>';
          const chip = target.querySelector('span') as HTMLElement;
          target
            .querySelector('b')
            ?.addEventListener('click', () => chip.remove());
          const po = new SelectPageObject(selectDomDriver(target));
          const before = po.chipLabels();
          po.removeChip('Ana');
          return `${before} -> ${po.chipLabels().length} chips`;
        })(),
      ).then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
