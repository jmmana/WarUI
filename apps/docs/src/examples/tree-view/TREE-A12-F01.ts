import { createEditExample } from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F01',
  title: 'Rename a node with F2',
  description: 'Editable nodes turn into a text box with F2.',
  expectedBehavior:
    'Focus a node, press F2, type and press Enter. Escape restores the name.',
});
