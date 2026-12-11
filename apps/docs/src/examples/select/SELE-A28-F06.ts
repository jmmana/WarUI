import { selectEventLog } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F06',
  'Live event log inspector',
  'Events with payload and timestamp.',
  {
    attributes: [['label', 'Live event log inspector']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const el = document.createElement('div');
        let t = 0;
        const log = selectEventLog(el, ['open', 'change'], () => (t += 5));
        el.dispatchEvent(new CustomEvent('open'));
        el.dispatchEvent(new CustomEvent('change', { detail: 'a' }));
        return JSON.stringify(log);
      })(),
  },
);
