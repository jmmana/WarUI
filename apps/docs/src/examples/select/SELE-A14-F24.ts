import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F24',
  'Modular imports',
  'Each feature is its own attribute, so unused ones cost nothing at runtime.',
  {
    options: numbered,
    attributes: [
      ['virtual', false],
      ['instrument', false],
      ['index-search', false],
    ],
  },
);
