import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F20',
  'Programmatic selection API',
  'selectValues, deselectValues and selectAllOptions drive the selection.',
  {
    attributes: [multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Add Basil': (el) =>
        (el.selectValues as (v: string[]) => void)(['Basil']),
      'Remove Basil': (el) =>
        (el.deselectValues as (v: string[]) => void)(['Basil']),
      All: (el) => (el.selectAllOptions as () => void)(),
    },
  },
);
