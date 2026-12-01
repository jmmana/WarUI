import { mountGridDom, scopedGridCss } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productGrid } from '../../lib/grid-demo.js';

const source = `const dom = await mountGridDom(api, {
  container,
  classPrefix: 'demo-grid',
  label: 'Products',
});
dom.setSlot('toolbar', toolbarNode); // identity kept across renders
dom.getRootElement(); // role="grid", owned by the grid`;

export default {
  featureId: 'GRID-A01-F21',
  title: 'DOM ownership contract',
  description:
    'The grid owns its root, sets one attribute on the container and exposes toolbar, empty and footer slots.',
  expectedBehavior:
    'The overlay shows owned regions (solid) and consumer slots (dashed). A foreign node injected into the owned body triggers a warning and is removed on the next render. Slot content persists across re-renders.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mountGridDom',
      description: 'Attaches the DOM renderer to a container.',
    },
    {
      kind: 'Attribute',
      name: 'data-wargrid-owned',
      description: 'Marks grid-owned nodes and the container.',
    },
    {
      kind: 'Method',
      name: 'setSlot',
      description: 'Fills the toolbar, empty or footer slot.',
    },
    {
      kind: 'Method',
      name: 'getRootElement',
      description: 'Returns the grid root element.',
    },
    {
      kind: 'Option',
      name: 'classPrefix',
      description: 'Scopes every class set by the grid.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  async render(target) {
    const doc = target.ownerDocument;
    const css = doc.createElement('style');
    css.textContent =
      scopedGridCss('demo-grid') +
      '[data-overlay="true"] [data-wargrid-owned]{outline:2px solid #0a7}[data-overlay="true"] [data-wargrid-slot]{outline:2px dashed #c60;min-height:1rem}';
    const overlay = doc.createElement('input');
    overlay.type = 'checkbox';
    const overlayLabel = doc.createElement('label');
    overlayLabel.append(overlay, ' Ownership overlay');
    const toolbarInput = doc.createElement('input');
    toolbarInput.value = 'Toolbar';
    const toolbarLabel = doc.createElement('label');
    toolbarLabel.append('Toolbar content ', toolbarInput);
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Ownership status');
    const stage = doc.createElement('div');
    stage.dataset.overlay = 'false';
    const container = doc.createElement('div');
    stage.append(container);

    const api = productGrid(5, false);
    let warned = '';
    const dom = await mountGridDom(api, {
      container,
      classPrefix: 'demo-grid',
      label: 'Products',
      development: true,
      onWarning: (message) => {
        warned = message;
      },
    });
    const toolbarNode = doc.createElement('span');
    toolbarNode.textContent = toolbarInput.value;
    dom.setSlot('toolbar', toolbarNode);
    const footerNode = doc.createElement('span');
    footerNode.textContent = 'Footer content';
    dom.setSlot('footer', footerNode);

    overlay.addEventListener('change', () => {
      stage.dataset.overlay = String(overlay.checked);
    });
    toolbarInput.addEventListener('input', () => {
      toolbarNode.textContent = toolbarInput.value;
    });
    let next = 6;
    target.append(
      css,
      overlayLabel,
      toolbarLabel,
      action(doc, 'Inject a foreign node', () => {
        const foreign = doc.createElement('div');
        foreign.textContent = 'Foreign node';
        dom.getRootElement().append(foreign);
      }),
      action(doc, 'Add row', () => {
        warned = '';
        const id = next++;
        api.setRows([
          ...api.getState().rows,
          { id, name: `Product ${id}`, price: 5, stock: 1 },
        ]);
        const kept = dom.getSlot('toolbar').firstChild === toolbarNode;
        status.textContent = `${warned || 'No foreign nodes.'} Toolbar node kept: ${kept ? 'yes' : 'no'}`;
      }),
      status,
      stage,
    );
  },
} satisfies Example;
