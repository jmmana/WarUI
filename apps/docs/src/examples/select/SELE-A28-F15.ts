import { selectFromNative } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F15',
  'Migration from native select',
  'Groups, disabled options and name are preserved.',
  {
    attributes: [['label', 'Migration from native select']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, host) => {
      const target = document.createElement('div');
      host.append(target);
      void Promise.resolve(
        (() => {
          target.innerHTML =
            '<select name="c"><optgroup label="EU"><option value="fr" selected>France</option></optgroup><option value="x" disabled>X</option></select>';
          return JSON.stringify(
            selectFromNative(
              target.querySelector('select') as HTMLSelectElement,
            ),
          );
        })(),
      ).then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
