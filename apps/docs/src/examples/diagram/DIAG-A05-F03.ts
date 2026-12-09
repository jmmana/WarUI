import { createDiagramInteractionExample } from '../../lib/diagram-events-example.js';

export default createDiagramInteractionExample({
  featureId: 'DIAG-A05-F03',
  title: 'Multiple labels per node',
  description: 'A node carries several labels, each with its own anchor, offset and style.',
  expectedBehavior: 'The Review node shows a title, a subtitle below it and a red DOWN badge at its top-right corner; hiding the badge removes it from the canvas and from the accessible description.',
  controls: [
    { name: 'badgeVisible', label: 'Show badge', type: 'checkbox', default: true },
    { name: 'badgeAnchor', label: 'Badge anchor', type: 'select', default: 'outside-top-right', options: [{ value: 'outside-top-right', label: 'outside top right' }, { value: 'top-right', label: 'top right' }, { value: 'outside-below', label: 'outside below' }] },
  ],
  events: [],
  apply(element, values) {
    element.model.updateNode('review', {
      labels: [
        { id: 'title', text: 'Review', anchor: 'center', primary: true },
        { id: 'sub', text: '10.0.0.7', anchor: 'bottom', style: { fontSize: 9, color: '#64748b' } },
        { id: 'badge', text: 'DOWN', anchor: values.badgeAnchor as 'top-right', visible: values.badgeVisible === true, style: { background: '#dc2626', color: '#ffffff', fontSize: 10 } },
      ],
    });
  },
});
