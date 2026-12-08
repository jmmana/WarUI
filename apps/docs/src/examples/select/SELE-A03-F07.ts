import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F07',
  'Max Visible Tag Count',
  'max-tags limits the visible chips.',
  {
    attributes: [multi, ['max-tags', '3']],
    options: plain,
    props: { value: plain },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
