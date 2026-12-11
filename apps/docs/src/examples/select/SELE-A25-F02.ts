import { selectCreateIds } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F02',
  'Web Component war-select',
  'The custom element is defined and maps attributes to properties.',
  {
    attributes: [['label', 'Web Component war-select']],
    options: ['One', 'Two', 'Three'],
    state: () => `defined: ${customElements.get('war-select') !== undefined}`,
  },
);
