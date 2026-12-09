import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F15',
  'Tri-state select-all scoped to filtered subset',
  'While searching, select-all acts on the matches only.',
  {
    attributes: [multi, ['select-all', true], ['searchable', true]],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
