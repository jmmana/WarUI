import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F10',
  'State Data Attributes for Styling',
  'Selected rows are styled through part and state.',
  {
    options: plain,
    props: { value: 'Mint' },
    state: (el) => {
      const trigger = el.shadowRoot?.querySelector('[part=trigger]');
      return `data-open: ${trigger?.hasAttribute('data-open') ?? false}`;
    },
  },
);
