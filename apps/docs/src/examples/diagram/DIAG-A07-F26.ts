import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F26',
  title: 'Touch and pen direct manipulation',
  description: 'Handles and the marquee work with touch and pen; one finger on empty canvas can select.',
  expectedBehavior: 'On a touch screen drag the large handles; with marquee tool one finger draws a selection rectangle.',
  controls: [
    { name: 'tool', label: 'Empty-canvas tool', type: 'select', default: 'marquee', options: [{ value: 'pointer', label: 'pointer' }, { value: 'marquee', label: 'marquee' }, { value: 'lasso', label: 'lasso' }] }
  ],
  events: ['transform-resize', 'marquee-select'],
  select: ['review'],
  options: (values) => (({ handles: true, rotate: true, tool: values.tool === 'lasso' ? 'lasso' : values.tool === 'pointer' ? 'pointer' : 'marquee', touchHandleSize: 44 })),
  apply(element, values) {
    element.touchOneFingerAction = 'select';
  },
});
