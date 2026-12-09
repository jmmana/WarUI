import { createErDiagram } from '@warlockcode/warui-core';
import type { ErCardinality } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const cards = ['one', 'many', 'zero-one', 'zero-many', 'one-many'].map((v) => ({ value: v, label: v }));

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F09',
  title: 'ER diagram template',
  description:
    'createErDiagram({ diagramType: "er", entities, relationships, attachToRow }) builds table nodes with key markers and crow-foot relationships.',
  expectedBehavior:
    'Changing cardinality updates the end symbols. With row attachment on, relationships connect to the exact key row and follow it; with it off they connect to the table.',
  controls: [
    { name: 'fromCard', label: 'Cardinality (customers end)', type: 'select', default: 'one', options: cards },
    { name: 'toCard', label: 'Cardinality (orders end)', type: 'select', default: 'zero-many', options: cards },
    { name: 'attachToRow', label: 'Attach to rows', type: 'checkbox', default: true },
    { name: 'showTypes', label: 'Show data types', type: 'checkbox', default: true },
  ],
  setup(element, values, target) {
    const attachToRow = values.attachToRow !== false;
    const er = createErDiagram({
      diagramType: 'er',
      attachToRow,
      entities: [
        { id: 'customers', attributes: [{ name: 'id', type: 'INTEGER', key: 'pk' }, { name: 'email', type: 'VARCHAR(255)', key: 'unique' }, { name: 'name', type: 'TEXT', nullable: true }] },
        { id: 'orders', attributes: [{ name: 'id', type: 'INTEGER', key: 'pk' }, { name: 'customer_id', type: 'INTEGER', key: 'fk' }, { name: 'total', type: 'NUMERIC(10,2)' }] },
        { id: 'order_items', attributes: [{ name: 'order_id', type: 'INTEGER', key: 'fk' }, { name: 'sku', type: 'VARCHAR(255)' }, { name: 'qty', type: 'INTEGER' }] },
      ],
      relationships: [
        { from: { entity: 'customers', attribute: 'id' }, to: { entity: 'orders', attribute: 'customer_id' }, cardinality: { from: values.fromCard as ErCardinality, to: values.toCard as ErCardinality } },
        { from: { entity: 'orders', attribute: 'id' }, to: { entity: 'order_items', attribute: 'order_id' }, cardinality: { from: 'one', to: 'one-many' } },
      ],
    });
    element.showTypes = values.showTypes !== false;
    Object.assign(element, { nodes: er.nodes, connectors: er.connectors });
    element.fitToContent();
    const add = target.ownerDocument.createElement('button');
    add.type = 'button';
    add.textContent = 'Add entity';
    add.addEventListener('click', () => (element as unknown as { addTable(): string }).addTable());
    target.append(add);
  },
});
