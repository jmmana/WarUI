import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const employees = [
  { empNo: 1, displayName: 'Ana Ruiz', email: 'ana@x.io', dept: 'Board', role: 'manager', importance: 3 },
  { empNo: 2, displayName: 'Luis Vega', email: 'luis@x.io', dept: 'Sales', role: 'manager', importance: 2 },
  { empNo: 3, displayName: 'Mia Soto', email: 'mia@x.io', dept: 'Tech', role: 'manager', importance: 2 },
  { empNo: 4, displayName: 'Omar Paz', email: 'omar@x.io', dept: 'Sales', role: 'staff', importance: 1 },
  { empNo: 5, displayName: 'Eva Lima', email: 'eva@x.io', dept: 'Sales', role: 'staff', importance: 1 },
  { empNo: 6, displayName: 'Noa Cruz', email: 'noa@x.io', dept: 'Tech', role: 'staff', importance: 1 },
  { empNo: 7, displayName: 'Iker Mora', email: 'iker@x.io', dept: 'Tech', role: 'staff', importance: 1 },
  { empNo: 8, displayName: 'Lia Gil', email: 'lia@x.io', dept: 'Tech', role: 'staff', importance: 1 },
];
const reports = [
  [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7], [3, 8],
].map(([from, to]) => ({ from, to }));

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F02',
  title: 'Node field mapping',
  description:
    'nodeFields tells the diagram which property of your records is the key, label, shape and width.',
  expectedBehavior:
    'Changing the text mapping relabels every node without changing keys; mapping shape from role gives managers rectangles and staff ellipses; the width mapping scales nodes by importance.',
  controls: [
    {
      name: 'textField',
      label: 'Text field',
      type: 'select',
      default: 'displayName',
      options: [
        { value: 'displayName', label: 'displayName' },
        { value: 'email', label: 'email' },
        { value: 'dept', label: 'dept' },
      ],
    },
    {
      name: 'shapeField',
      label: 'Shape field',
      type: 'select',
      default: 'role',
      options: [
        { value: 'role', label: 'role' },
        { value: 'none', label: 'none' },
      ],
    },
    { name: 'mapWidth', label: "Map width from 'importance'", type: 'checkbox', default: true },
  ],
  setup(element, values) {
    const records = employees.map((e) => ({
      ...e,
      role: e.role === 'manager' ? 'rect' : 'ellipse',
      importance: 100 + e.importance * 40,
    }));
    element.nodeFields = {
      key: 'empNo',
      text: String(values.textField ?? 'displayName'),
      ...(values.shapeField === 'none' ? {} : { shape: 'role' }),
      ...(values.mapWidth ? { width: 'importance' } : {}),
    };
    element.setData(records, reports);
    element.fitToContent();
  },
});
