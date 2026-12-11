import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F15',
  title: 'Port type compatibility and custom validation',
  description: 'A port accepts only listed types and a validate callback can add rules.',
  expectedBehavior: 'The number output connects to the number input only; the text input is refused.',
  controls: [
    { name: 'strict', label: 'Custom rule: no feedback', type: 'checkbox', default: true }
  ],
  events: ['port-connect', 'port-connect-rejected'],
  options: (values) => (({ ports: { visibility: 'always', connect: true, validate: values.strict === true ? (from, to) => (from.node.id === to.node.id ? 'No feedback loops.' : undefined) : undefined } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', portType: 'number', label: 'Number' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'num', x: 0, y: 0, side: 'left', offset: 0.3, direction: 'input', accepts: ['number'], label: 'Number in' }, { id: 'txt', x: 0, y: 0, side: 'left', offset: 0.7, direction: 'input', accepts: ['text'], label: 'Text in' }] },
    ]);
  },
});
