import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F17',
  'Bulk change events with diff payload',
  'war-change reports the added and removed values.',
  {
    attributes: [multi, ['select-all', true]],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    events: ['war-change'],
  },
);
