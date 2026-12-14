import { createDiagramInteractionExample } from '../../lib/diagram-events-example.js';

export default createDiagramInteractionExample({
  featureId: 'DIAG-A19-F01',
  title: 'Basic node and link tooltips',
  description: 'A tooltip shows the value of a data field when the pointer rests on a node or connector.',
  expectedBehavior: 'Hovering a node or connector shows the bound field; changing the field updates the next tooltip; disabling tooltips stops them; the event log lists tooltip-showing, tooltip-shown and tooltip-hidden.',
  controls: [
    { name: 'tooltipEnabled', label: 'Tooltips enabled', type: 'checkbox', default: true },
    { name: 'tooltipTargets', label: 'Targets', type: 'select', default: 'both', options: [{ value: 'nodes', label: 'nodes' }, { value: 'links', label: 'links' }, { value: 'both', label: 'both' }] },
    { name: 'tooltipTextField', label: 'Text field', type: 'select', default: 'description', options: [{ value: 'description', label: 'description' }, { value: 'label', label: 'label' }, { value: 'id', label: 'id' }] },
  ],
  events: ['tooltip-showing', 'tooltip-shown', 'tooltip-hidden'],
  apply(element, values) {
    element.tooltipEnabled = values.tooltipEnabled === true;
    element.tooltipTargets = values.tooltipTargets as 'both';
    element.tooltipTextField = String(values.tooltipTextField);
    for (const id of ['start', 'review', 'finish'])
      element.model.updateNode(id, { data: { ...(element.model.getNode(id)?.data ?? {}), description: `${id} step of the process` } });
  },
});
