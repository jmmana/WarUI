import { createDiagramModel } from '@warlockcode/warui-core';
import '../src/components/diagram/war-diagram.js';

const el = document.querySelector('#d') as HTMLElement & Record<string, unknown>;
const model = createDiagramModel();
const names = ['Invoice', 'Customer', 'Order', 'Product', 'Payment', 'Shipment'];
for (let i = 0; i < 60; i += 1)
  model.addNode({
    id: `n${i}`,
    type: 'rectangle',
    x: (i % 10) * 200,
    y: Math.floor(i / 10) * 140,
    width: 140,
    height: 60,
    data: { label: `${names[i % names.length]} ${i}` },
  });
el.model = model;
el.searchEnabled = true;
(window as unknown as { diagram: unknown }).diagram = el;
