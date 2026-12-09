import { selectDemo } from '../../lib/select-demo-kit.js';

const zones = ['America/Bogota', 'Europe/Prague', 'Asia/Tokyo'];
const setup = { options: zones, initialState: { value: 'Europe/Prague' } };

export default selectDemo(
  'SELE-A30-F03',
  'Initial state hydration without flicker',
  'initialState is applied before the first render, so the placeholder never shows.',
  {
    attributes: [['label', 'Timezone']],
    options: zones,
    props: setup,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Reload page': () => location.reload(),
    },
  },
);
