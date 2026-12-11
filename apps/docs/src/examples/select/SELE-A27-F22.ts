import { selectTemplateConformance } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F22',
  'Custom template conformance suite',
  'Checks a template keeps role, testid and aria-selected.',
  {
    attributes: [['label', 'Custom template conformance suite']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectTemplateConformance(() => ({
          role: 'option',
          testid: 'x',
          ariaSelected: 'false',
        })),
        selectTemplateConformance(() => ({
          role: null,
          testid: null,
          ariaSelected: null,
        })),
      ]),
  },
);
