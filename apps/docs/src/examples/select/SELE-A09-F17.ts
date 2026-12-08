import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F17',
  'Dropdown Header Template',
  'Content in the header slot stays above the list.',
  {
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => {
      const header = el.ownerDocument.createElement('strong');
      header.slot = 'header';
      header.textContent = 'Fresh herbs';
      el.append(header);
    },
  },
);
