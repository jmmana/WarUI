import { check, choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F03',
  title: 'Keyboard',
  description: 'Arrows open, close and walk the tree; `*` opens the siblings.',
  expectedBehavior:
    'Right opens and then enters, Left closes and then goes up; right to left swaps them.',
  controls: [
    check('asterisk', 'expandSiblingsOnAsterisk', true),
    choice('dir', 'Text direction', 'ltr', ['ltr', 'rtl']),
  ],
  properties: (values) => ({
    expandSiblingsOnAsterisk: values.asterisk === true,
    dir: String(values.dir),
  }),
  setup: (tree, _values, report) => {
    tree.addEventListener('keydown', (event) => report(`key ${event.key}`));
  },
});
