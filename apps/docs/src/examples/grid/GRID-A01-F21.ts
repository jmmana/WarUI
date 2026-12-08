import { mountGridDom, scopedGridCss } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
} from './_demo/index.js';

const ownedCss = `
.demo-grid-root { max-block-size: 240px; overflow: auto; border: 1px solid var(--wgd-line); border-radius: 10px; background: var(--wgd-bg); }
.demo-grid-header { position: sticky; inset-block-start: 0; min-inline-size: max-content; background: var(--wgd-head-bg); border-block-end: 1px solid var(--wgd-strong-line); }
.demo-grid-row { min-inline-size: max-content; }
.demo-grid-row:nth-child(odd) { background: var(--wgd-zebra); }
.demo-grid-cell { flex: 0 0 150px; padding: 6px 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.demo-grid-slot:empty { display: none; }
.demo-grid-slot { padding: 4px 0; color: var(--wgd-muted); }`;

const source = `const dom = await mountGridDom(api, {
  container,
  classPrefix: 'demo-grid',
  label: 'Owned DOM',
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
    const api = createPeopleGrid(40);
    const demo = mountGridDemo(target, { grid: api, height: 220 });
    const css = doc.createElement('style');
    css.textContent =
      scopedGridCss('demo-grid') +
      ownedCss +
      '[data-overlay="true"] [data-wargrid-owned]{outline:2px solid #0a7}[data-overlay="true"] [data-wargrid-slot]{outline:2px dashed #c60;min-height:1rem}';
    const status = demo.output('Ownership status', '', 'Owned DOM');
    const stage = doc.createElement('div');
    stage.dataset.overlay = 'false';
    const container = doc.createElement('div');
    stage.append(css, container);
    demo.box('Owned DOM').append(stage);

    let warned = '';
    const dom = await mountGridDom(api, {
      container,
      classPrefix: 'demo-grid',
      label: 'Owned DOM',
      development: true,
      onWarning: (message) => {
        warned = message;
      },
    });
    const toolbarNode = doc.createElement('span');
    toolbarNode.textContent = 'Toolbar';
    dom.setSlot('toolbar', toolbarNode);
    const footerNode = doc.createElement('span');
    footerNode.textContent = 'Footer content';
    dom.setSlot('footer', footerNode);

    demo.toggle('Ownership overlay', false, (checked) => {
      stage.dataset.overlay = String(checked);
    });
    const toolbarInput = demo.input('Toolbar content', {}, (value) => {
      toolbarNode.textContent = value;
    });
    toolbarInput.value = 'Toolbar';
    let next = 41;
    demo.button('Inject a foreign node', () => {
      const foreign = doc.createElement('div');
      foreign.textContent = 'Foreign node';
      dom.getRootElement().append(foreign);
    });
    demo.button('Add row', () => {
      warned = '';
      const id = next++;
      const [person] = createPeople(1, id);
      if (!person) return;
      api.setRows([
        ...api.getState().rows,
        { ...person, id, name: `New person ${id}` },
      ]);
      const kept = dom.getSlot('toolbar').firstChild === toolbarNode;
      status.value = `${warned || 'No foreign nodes.'} Toolbar node kept: ${kept ? 'yes' : 'no'}`;
    });
  },
} satisfies Example;
