import { safeSelectTemplate } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F07',
  'Opt-in HTML Templates with a Required Sanitizer',
  'Templates run through a sanitizer that you must supply; errors fall back to text.',
  {
    attributes: [['label', 'Opt-in HTML Templates with a Required Sanitizer']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      safeSelectTemplate(
        (v: string) => {
          throw new Error(v);
        },
        (v) => 'text: ' + v,
      )('x'),
  },
);
