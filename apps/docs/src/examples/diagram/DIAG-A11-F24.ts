import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F24',
  title: 'Role-based edit policy callback',
  description: 'editPolicy decides per action and node.',
  expectedBehavior:
    'With the viewer role nothing can be moved or deleted; the editor role can.',
  controls: [
    {
      name: 'role',
      label: 'Role',
      type: 'select',
      default: 'viewer',
      options: [
        { value: 'viewer', label: 'viewer' },
        { value: 'editor', label: 'editor' },
      ],
    },
  ],
  init(el) {
    el.select(['a', 'b']);
  },
  apply: (el, v) => {
    const role = String(v.role);
    el.editPolicy = ({ action }) => role === 'editor' || action === 'select';
  },
  readout: (el) =>
    `can move a: ${el.can('a', 'move')} | moved ${el.model.getNode('a')?.x}`,
  actions: [{ label: 'Nudge selection', run: (el) => void el.nudge(30, 0) }],
});
