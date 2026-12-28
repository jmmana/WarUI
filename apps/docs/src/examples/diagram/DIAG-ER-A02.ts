import { createDiagramModel, createErRelationship, createErTableNode } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';
import { addReadout } from '../../lib/diagram-lab.js';

/** 18 tables in rows of six; table_5 has 40 columns. */
function createSchema() {
  const model = createDiagramModel();
  for (let t = 0; t < 18; t += 1)
    model.addNode(
      createErTableNode({
        id: `t${t}`,
        name: `table_${t}`,
        x: (t % 6) * 300,
        y: Math.floor(t / 6) * 260,
        columns: Array.from({ length: t === 5 ? 40 : 4 }, (_, c) => ({ id: `c${c}`, name: c ? `column_${c}` : 'id', type: 'INTEGER', pk: c === 0, fk: c === 1 })),
      }),
    );
  // One table with its own colour, which the minimap repeats.
  model.updateNode('t8', { style: { fill: '#f59e0b' } });
  const connect = (id: string, from: number, to: number, label?: string, identifying = true) =>
    createErRelationship(id, { nodeId: `t${from}`, portId: 'c0:r' }, { nodeId: `t${to}`, portId: 'c1:l' }, { label, identifying });
  // table_0 to table_3 would pass behind table_1 and table_2: two waypoints lift it over them.
  model.addConnector({ ...connect('crossing', 0, 3, 'table_0.id = table_3.column_1'), points: [{ x: 250, y: -60 }, { x: 850, y: -60 }] });
  for (let t = 6; t < 17; t += 1) model.addConnector(connect(`r${t}`, t, t + 1, undefined, t % 2 === 0));
  // A line that blends the colours of its ends; select it to slide them.
  model.addConnector({ id: 'blend', source: { nodeId: 't2', side: 'bottom' }, target: { nodeId: 't9', side: 'top', offset: 0.25 }, style: { strokeGradient: { from: '#2563eb', to: '#f59e0b' } } });
  return model;
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-ER-A02',
  title: 'ER schema with manual routing and long tables',
  description:
    'connectorEditing adds draggable waypoints, attach sides and labels that keep clear of tables; tableOptions collapses long tables, colours them and marks notes.',
  expectedBehavior:
    'Drag a connector to add a waypoint and use "Reset path" (or the R key, when the button is off) to remove them; drag a table to see war-node-drag; "Show the exported PNG" draws table_8 with exportNode; expand table_5 with the keyboard or the pointer; dashed relationships are non-identifying.',
  controls: [
    { name: 'collapsedColumns', label: 'Columns shown before collapsing', type: 'number', default: 6, min: 2, max: 40 },
    { name: 'autoColors', label: 'Automatic table colours', type: 'checkbox', default: true },
    { name: 'animatedEdges', label: 'Animated flow', type: 'checkbox', default: true },
    { name: 'resetPathButton', label: '"Reset path" button', type: 'checkbox', default: true },
    { name: 'exportPreview', label: 'Show the exported PNG', type: 'checkbox', default: false },
  ],
  setup(element, values, target) {
    element.model = createSchema();
    element.animatedEdges = values.animatedEdges !== false;
    Object.assign(element, {
      connectorEditing: true,
      resetPathButton: values.resetPathButton !== false,
      showMinimap: true,
      tableOptions: {
        collapsedColumns: Number(values.collapsedColumns),
        autoColors: values.autoColors !== false,
        notes: ['t0', 't5/c1'],
        flowLegend: values.animatedEdges !== false,
      },
    });
    element.fitToContent();
    // Exports call exportNode for each node: return SVG to draw it yourself, or null to keep the default.
    element.exportNode = ({ node, width, height }: { node: { id: string }; width: number; height: number }) =>
      node.id === 't8' ? `<rect width="${width}" height="${height}" rx="8" fill="#f59e0b"/><text x="12" y="24" fill="#111827">table_8, drawn by the application</text>` : null;
    if (values.exportPreview === true)
      void element.exportPng({ scale: 1 }).then((png: Blob) => {
        const image = document.createElement('img');
        image.alt = 'The exported PNG';
        image.style.maxWidth = '100%';
        image.src = URL.createObjectURL(png);
        image.onload = () => URL.revokeObjectURL(image.src);
        target.append(image);
      });
    const out = addReadout(target);
    element.addEventListener('war-node-drag', (event) => {
      const { node, ids } = (event as CustomEvent<{ node: { id: string; x: number; y: number }; ids: string[] }>).detail;
      out.textContent = `war-node-drag: ${node.id} at ${Math.round(node.x)}, ${Math.round(node.y)}; moving ${ids.join(', ')}`;
    });
  },
});
