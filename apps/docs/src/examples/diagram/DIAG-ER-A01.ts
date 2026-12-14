import {
  createDiagramModel,
  createErRelationship,
  createErTableNode,
} from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const table = (
  id: string,
  x: number,
  y: number,
  columns: Parameters<typeof createErTableNode>[0]['columns'],
) => createErTableNode({ id, name: id, x, y, columns });

export default createDiagramFeatureExample({
  featureId: 'DIAG-ER-A01',
  title: 'Entity-relationship tables and crow-foot relationships',
  description:
    'Draggable database tables with per-column ports; drag from one port to another to relate two columns.',
  expectedBehavior:
    'Drag a table by its header, drag a circle port onto another port to create a relationship, and switch the routing style.',
  controls: [
    {
      name: 'relationshipRouting',
      label: 'Routing',
      type: 'select',
      default: 'orthogonal',
      options: [
        { value: 'orthogonal', label: 'Orthogonal' },
        { value: 'curved', label: 'Curved' },
        { value: 'straight', label: 'Straight' },
      ],
    },
    {
      name: 'allowSelfReference',
      label: 'Allow self reference',
      type: 'checkbox',
      default: false,
    },
  ],
  setup(element) {
    const nodes = [
      table('users', 40, 40, [
        { id: 'id', name: 'id', type: 'INTEGER', pk: true },
        { id: 'email', name: 'email', type: 'VARCHAR(255)', unique: true },
        { id: 'bio', name: 'bio', type: 'TEXT', nullable: true },
      ]),
      table('orders', 420, 90, [
        { id: 'id', name: 'id', type: 'INTEGER', pk: true },
        { id: 'user_id', name: 'user_id', type: 'INTEGER', fk: true },
        { id: 'total', name: 'total', type: 'NUMERIC(10,2)' },
      ]),
      {
        id: 'ship',
        type: 'process',
        shape: 'flow.terminator',
        x: 760,
        y: 120,
        width: 130,
        height: 56,
        data: { label: 'Ship order' },
      },
    ];
    const connectors = [
      createErRelationship(
        'users-orders',
        { nodeId: 'users', portId: 'id:r' },
        { nodeId: 'orders', portId: 'user_id:l' },
      ),
      {
        id: 'orders-ship',
        source: { nodeId: 'orders', portId: 'total:r' },
        target: { nodeId: 'ship' },
        type: 'orthogonal',
        targetDecorator: 'arrow',
      },
    ];
    Object.assign(element, { nodes, connectors });
    element.fitToContent();
  },
});
