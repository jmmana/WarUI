import { createDiagramModel, createErRelationship, createErTableNode } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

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
  const connect = (id: string, from: number, to: number, label?: string, identifying = true) =>
    createErRelationship(id, { nodeId: `t${from}`, portId: 'c0:r' }, { nodeId: `t${to}`, portId: 'c1:l' }, { label, identifying });
  // table_0 to table_3 would pass behind table_1 and table_2: two waypoints lift it over them.
  model.addConnector({ ...connect('crossing', 0, 3, 'table_0.id = table_3.column_1'), points: [{ x: 250, y: -60 }, { x: 850, y: -60 }] });
  for (let t = 6; t < 17; t += 1) model.addConnector(connect(`r${t}`, t, t + 1, undefined, t % 2 === 0));
  return model;
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-ER-A02',
  title: 'ER schema with manual routing and long tables',
  description:
    'connectorEditing adds draggable waypoints, attach sides and labels that keep clear of tables; tableOptions collapses long tables, colours them and marks notes.',
  expectedBehavior:
    'Drag a connector to add a waypoint and use "Reset path" to remove them; expand table_5 with the keyboard or the pointer; dashed relationships are non-identifying.',
  controls: [
    { name: 'collapsedColumns', label: 'Columns shown before collapsing', type: 'number', default: 6, min: 2, max: 40 },
    { name: 'autoColors', label: 'Automatic table colours', type: 'checkbox', default: true },
    { name: 'animatedEdges', label: 'Animated flow', type: 'checkbox', default: true },
  ],
  setup(element, values) {
    element.model = createSchema();
    element.animatedEdges = values.animatedEdges !== false;
    Object.assign(element, {
      connectorEditing: true,
      tableOptions: {
        collapsedColumns: Number(values.collapsedColumns),
        autoColors: values.autoColors !== false,
        notes: ['t0', 't5/c1'],
        flowLegend: values.animatedEdges !== false,
      },
    });
    element.fitToContent();
  },
});
