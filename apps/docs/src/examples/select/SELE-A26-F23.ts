import { selectOwnPositioning } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F23',
  'Bring-your-own positioning and portal',
  'Your layer shows; outside click returns focus.',
  {
    attributes: [['label', 'Bring-your-own positioning and portal']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const log: string[] = [];
        const p = selectOwnPositioning({
          show: (a) => log.push(`show ${a}`),
          hide: () => log.push('hide'),
        });
        p.open('trigger-1');
        return `${log.join()} -> focus ${p.outsideClick()}`;
      })(),
  },
);
