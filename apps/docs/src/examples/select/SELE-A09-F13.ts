import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F13',
  'Group Header Template',
  'Headings show how many options each group holds.',
  {
    options: food,
    props: {
      renderGroup: (group: string, count: number) =>
        `${group.toUpperCase()} (${count})`,
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
