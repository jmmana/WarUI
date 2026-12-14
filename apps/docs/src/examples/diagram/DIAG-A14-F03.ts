import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const routers = ['R1', 'R2', 'R3', 'R4', 'R5'].map((id) => ({ id, text: id }));
const links = [
  ['L1', 'R1', 'R2', 10], ['L2', 'R1', 'R3', 40], ['L3', 'R2', 'R4', 10],
  ['L4', 'R3', 'R4', 100], ['L5', 'R3', 'R5', 40], ['L6', 'R4', 'R5', 10], ['L7', 'R2', 'R5', 100],
].map(([linkId, a_end, z_end, bandwidth]) => ({ linkId, a_end, z_end, bandwidth, style: { strokeWidth: Math.max(1, Number(bandwidth) / 12) } }));

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F03',
  title: 'Edge field mapping',
  description:
    'edgeFields maps your own link properties (a_end, z_end, bandwidth) to the edge source, target and label.',
  expectedBehavior:
    'Swapping the mappings flips every arrowhead; the label field changes immediately; the stroke width follows bandwidth when mapped.',
  controls: [
    {
      name: 'labelField',
      label: 'Label field',
      type: 'select',
      default: 'bandwidth',
      options: [
        { value: 'bandwidth', label: 'bandwidth' },
        { value: 'linkId', label: 'linkId' },
        { value: 'none', label: 'none' },
      ],
    },
    { name: 'reverse', label: 'Reverse direction', type: 'checkbox', default: false },
    { name: 'mapStroke', label: 'Map stroke width from bandwidth', type: 'checkbox', default: true },
  ],
  setup(element, values) {
    element.edgeFields = {
      key: 'linkId',
      from: values.reverse ? 'z_end' : 'a_end',
      to: values.reverse ? 'a_end' : 'z_end',
      ...(values.labelField === 'none' ? { text: '__none__' } : { text: String(values.labelField) }),
      ...(values.mapStroke ? { style: 'style' } : { style: '__none__' }),
    };
    element.setData(routers, links);
    element.fitToContent();
  },
});
