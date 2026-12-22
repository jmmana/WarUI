/** An 18-table schema with a connector that crosses two tables (#3793). */
import { createDiagramModel, createErRelationship, createErTableNode } from '@warlockcode/warui-core';
import '../src/components/diagram/war-diagram.js';

const el = document.querySelector('#d') as HTMLElement & Record<string, unknown>;
const model = createDiagramModel();
for (let t = 0; t < 18; t += 1) {
  const count = t === 5 ? 40 : 4;
  model.addNode(
    createErTableNode({
      id: `t${t}`,
      name: `table_${t}`,
      x: (t % 6) * 300,
      y: Math.floor(t / 6) * 260,
      columns: Array.from({ length: count }, (_, c) => ({ id: `c${c}`, name: c ? `column_${c}` : 'id', type: 'INTEGER', pk: c === 0, fk: c === 1 })),
    }),
  );
}
const connect = (id: string, from: number, to: number, label?: string) =>
  model.addConnector(createErRelationship(id, { nodeId: `t${from}`, portId: 'c0:r' }, { nodeId: `t${to}`, portId: 'c1:l' }, { label }));
// table_0 to table_3 passes behind table_1 and table_2.
connect('crossing', 0, 3, 'table_0.id = table_3.column_1');
for (let t = 6; t < 17; t += 1) connect(`r${t}`, t, t + 1);
el.model = model;
el.connectorEditing = true;
(window as unknown as { diagram: unknown }).diagram = el;
