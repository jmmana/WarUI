import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
  createBranch,
} from '../../lib/tree-view-check-example.js';

const OPTIONS = [
  createBranch('Engine', ['Petrol', 'Diesel', 'Electric']),
  createBranch('Colour', ['Red', 'Blue']),
];

export default createCheckExample(
  'TREE-A05-F20',
  'One choice per group',
  'Radios: one checked node among siblings.',
  'Choosing an option clears its siblings only. Arrows move as in any tree and Space chooses.',
  [
    choice('mode', 'checkMode', 'radio', ['cascade', 'radio']),
    check('deselect', 'Allow deselect'),
    check('parents', 'Parents checkable'),
  ],
  async (target, values) => {
    await renderCheckTree(target, {
      items: OPTIONS,
      checkMode: values.mode as 'radio',
      radioDeselect: values.deselect === true,
      radioParents: values.parents === true,
    });
  },
  ' checkboxes check-mode="radio"',
);
