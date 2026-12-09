import { createDiagramInteractionExample } from '../../lib/diagram-events-example.js';

export default createDiagramInteractionExample({
  featureId: 'DIAG-A20-F02',
  title: 'Selection change events',
  description: 'One selection-change event reports the added and removed ids, the full selection and its source.',
  expectedBehavior: 'Clicks fire the event with source user, the buttons fire it with source api, and a call that changes nothing fires nothing.',
  controls: [
    { name: 'selectionMode', label: 'Selection mode', type: 'select', default: 'multiple', options: [{ value: 'single', label: 'single' }, { value: 'multiple', label: 'multiple' }, { value: 'none', label: 'none' }] },
  ],
  events: ['selection-change'],
  actions: [
    { label: 'Select all via API', run: (element) => element.selectAll() },
    { label: 'Clear via API', run: (element) => element.clearSelection() },
  ],
  apply(element, values) {
    element.selectionMode = values.selectionMode as 'none' | 'single' | 'multiple';
  },
});
