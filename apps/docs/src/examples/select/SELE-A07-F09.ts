import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

const KEY = 'war-select-demo-groups';

export default selectDemo(
  'SELE-A07-F09',
  'Controlled collapse state and defaults',
  'Closed groups by default or controlled by the app, kept in localStorage here.',
  {
    attributes: [['label', 'Food']],
    options: groups,
    props: {
      collapsibleGroups: true,
      expandGroupOfSelected: true,
      defaultCollapsedGroups: ['Vegetables', 'Herbs'],
      value: 'Leek',
    },
    setup: (el) => {
      el.addEventListener('war-group-toggle', (event) => {
        const { collapsedGroups } = (
          event as CustomEvent<{ collapsedGroups: string[] }>
        ).detail;
        if (!el.collapsedGroups) return;
        el.collapsedGroups = collapsedGroups;
        localStorage.setItem(KEY, JSON.stringify(collapsedGroups));
      });
    },
    actions: {
      controlled: (el) =>
        (el.collapsedGroups = JSON.parse(
          localStorage.getItem(KEY) ?? '["Fruit"]',
        ) as string[]),
      uncontrolled: (el) => (el.collapsedGroups = undefined),
      'forget storage': () => localStorage.removeItem(KEY),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
