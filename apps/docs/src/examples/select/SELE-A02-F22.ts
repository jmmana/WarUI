import { selectDemo, numbered, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F22',
  'Range selection within filtered results',
  'Shift+click ranges cover the visible matches only.',
  {
    attributes: [multi, ['searchable', true]],
    options: numbered,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
