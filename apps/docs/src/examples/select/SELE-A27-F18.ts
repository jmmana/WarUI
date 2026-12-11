import { selectRecordEvents } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F18',
  'Event trace recorder',
  'Assert exact event sequences.',
  {
    attributes: [['label', 'Event trace recorder']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const el = document.createElement('div');
        const rec = selectRecordEvents(el, ['open', 'change']);
        el.dispatchEvent(new CustomEvent('open'));
        el.dispatchEvent(new CustomEvent('change', { detail: 'a' }));
        return JSON.stringify(rec.trace);
      })(),
  },
);
