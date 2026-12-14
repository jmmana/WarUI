import { createDiagramModel, createErTableNode } from '@warlockcode/warui-core';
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
el.a11yEnabled = true;
(window as unknown as { diagram: unknown }).diagram = el;

if (new URLSearchParams(location.search).has('schema')) {
  const big = createDiagramModel();
  for (let t = 0; t < 200; t += 1)
    big.addNode(
      createErTableNode({
        id: `t${t}`,
        name: `table_${t}`,
        x: (t % 20) * 320,
        y: Math.floor(t / 20) * 500,
        columns: Array.from({ length: 15 }, (_, c) => ({ id: `t${t}.c${c}`, name: `col_${c}`, type: 'text', pk: c === 0 })),
      }),
    );
  for (let t = 1; t < 200; t += 1)
    big.addConnector({ id: `r${t}`, source: { nodeId: `t${t - 1}` }, target: { nodeId: `t${t}` } });
  el.virtualizationEnabled = true;
  el.model = big;
}

if (new URLSearchParams(location.search).has('bridge')) {
  // The Tailwind 4 / shadcn bridge from packages/react/README.md.
  const style = document.createElement('style');
  style.textContent = `
    :root { --background: #ffffff; --foreground: #0f172a; --primary: #7c3aed; --border: #e2e8f0; --ring: #7c3aed; --input: #94a3b8; }
    .dark { --background: #020617; --foreground: #f1f5f9; --primary: #c4b5fd; --border: #1e293b; --ring: #c4b5fd; --input: #475569; }
    :root, .dark { --war-color-surface: var(--background); --war-color-on-surface: var(--foreground); --war-color-primary: var(--primary);
      --war-color-border: var(--input); --war-color-border-subtle: var(--border); --war-color-focus-ring: var(--ring); }`;
  document.head.append(style);
}
