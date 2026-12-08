import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F07',
  'Focus return',
  'Escape returns focus to the trigger.',
  {
    attributes: [['searchable', true]],
    options: cities,
    state: (e) =>
      `focused part: ${e.shadowRoot?.activeElement?.getAttribute('part') ?? 'none'}`,
  },
);
