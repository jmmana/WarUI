import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F19',
  title: 'Selection filters and element-type targeting',
  description: 'selectableTypes limits what the user can select.',
  expectedBehavior: 'With only task selectable, process cards ignore clicks.',
  controls: [
    {
      name: 'onlyTasks',
      label: 'Only tasks selectable',
      type: 'checkbox',
      default: true,
    },
  ],
  init(el) {
    for (const id of ['b', 'd', 'f']) el.model.updateNode(id, { type: 'task' });
  },
  apply: (el, v) => {
    el.selectableTypes = v.onlyTasks === true ? ['task'] : undefined;
  },
});
