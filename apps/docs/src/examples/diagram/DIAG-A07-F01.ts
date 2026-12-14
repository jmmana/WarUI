import { createDiagramInteractionExample } from '../../lib/diagram-events-example.js';

export default createDiagramInteractionExample({
  featureId: 'DIAG-A07-F01',
  title: 'Single click selection',
  description: 'Clicking a node or connector selects it and clears the previous selection.',
  expectedBehavior: 'Clicking a node selects it, clicking another moves the selection, clicking empty canvas clears it when enabled, and selectionMode none ignores clicks.',
  controls: [
    { name: 'selectionMode', label: 'Selection mode', type: 'select', default: 'single', options: [{ value: 'none', label: 'none' }, { value: 'single', label: 'single' }, { value: 'multiple', label: 'multiple' }] },
    { name: 'clearOnBackgroundClick', label: 'Clear on background click', type: 'checkbox', default: true },
  ],
  events: ['selection-change'],
  apply(element, values) {
    element.selectionMode = values.selectionMode as 'none' | 'single' | 'multiple';
    element.clearOnBackgroundClick = values.clearOnBackgroundClick === true;
  },
});
