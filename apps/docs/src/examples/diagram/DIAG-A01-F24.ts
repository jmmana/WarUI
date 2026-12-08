import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F24',
  title: 'Ensure element visible',
  description: 'Select a node and fit its bounds into the interactive surface.',
  expectedBehavior: 'The selected node is brought into view with the minimum required pan and without changing zoom.',
  setup(element) { element.selectedIds = ['finish']; element.ensureVisible('finish'); },
});
