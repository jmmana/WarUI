import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F06',
  title: 'ARIA roles, names and descriptions',
  description: 'The container has a role and a name; every node and connector has a name, a role description and a description with its connection counts.',
  expectedBehavior: 'A screen reader announces, for example, "Review, rectangle node, 1 incoming, 1 outgoing connection".',
  controls: [
    { name: 'containerRole', label: 'Container role', type: 'select', default: 'application', options: [{ value: 'application', label: 'application' }, { value: 'graphics-document', label: 'graphics-document' }, { value: 'group', label: 'group' }] },
    { name: 'counts', label: 'Include connection counts', type: 'checkbox', default: true },
  ],
  setup(element, values) {
    const el = element as unknown as Record<string, unknown>;
    el.a11yEnabled = true;
    if (typeof values.containerRole === 'string') el.a11yContainerRole = values.containerRole;
    if (typeof values.counts === 'boolean') el.a11yConnectionCounts = values.counts;
  },
});
