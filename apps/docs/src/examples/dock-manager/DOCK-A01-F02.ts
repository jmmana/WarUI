import type { Example } from '../../lib/examples.js';
import {
  createDockModel,
  demoButton,
  demoSelect,
  demoToggle,
  mountDock,
  type DockSplitNode,
} from '../../lib/dock-demo.js';

const source = `import { createDockModel } from '@warlockcode/warui-core';

const model = createDockModel({
  root: {
    type: 'split',
    id: 'main',
    orientation: 'horizontal',
    sizes: [20, 60, 20], // rescaled to 0.2 / 0.6 / 0.2
    children: [
      { type: 'tabs', id: 'sidebar', panes: [{ id: 'nav', title: 'Navigation' }] },
      { type: 'tabs', id: 'editor', panes: [{ id: 'doc', title: 'Document' }] },
      { type: 'tabs', id: 'inspector', panes: [{ id: 'props', title: 'Properties' }] },
    ],
  },
});

model.on('layoutChange', (event) => {
  if (event.reason === 'resize') save(event.layout);
});
model.setSizes('main', [1, 1, 1]);
model.setOrientation('main', 'vertical');`;

const pane = (id: string, title: string) => ({ id, title, content: `${title} content` });

export default {
  featureId: 'DOCK-A01-F02',
  title: 'Split nodes: orientation and proportional sizes',
  description:
    'A split arranges its children along one axis and keeps each child share in the model, so a resize is part of the saved layout.',
  expectedBehavior:
    'Dragging a divider (or using Arrow, Shift+Arrow, Home and End on a focused divider) or moving a slider updates the layout and the sizes array in the readout. A drag emits one resize event when it ends. Switching orientation keeps proportions, child order and ids.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: "type: 'split'",
      description:
        'Node with orientation, children and sizes. A split with one child is allowed and produces a single-child-split warning.',
    },
    {
      kind: 'Property',
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      description: 'Horizontal places children side by side. Invalid values fall back to horizontal with a warning.',
    },
    {
      kind: 'Property',
      name: 'sizes',
      type: 'number[]',
      description:
        'One share per child, normalized to sum 1 (minimum share 5%). A length mismatch falls back to equal sizes with a warning; zero or negative values are clamped.',
    },
    {
      kind: 'Method',
      name: 'setSizes',
      type: '(nodeId: string, sizes: number[]) => boolean',
      description:
        'Rescales the values proportionally and emits layoutChange with reason "resize". Throws when the length does not match the children.',
    },
    {
      kind: 'Method',
      name: 'setOrientation',
      type: '(nodeId: string, orientation) => boolean',
      description: 'Emits layoutChange with reason "orientation".',
    },
    {
      kind: 'Event',
      name: 'layoutChange',
      type: '{ reason, nodeId?, paneId?, layout }',
      description: 'Emitted after every model change. Divider drags emit once, when the drag ends.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const model = createDockModel({
      root: {
        type: 'split',
        id: 'main',
        title: 'Main split',
        orientation: 'horizontal',
        sizes: [20, 60, 20],
        children: [
          { type: 'tabs', id: 'sidebar', title: 'Sidebar', panes: [pane('nav', 'Navigation')] },
          { type: 'tabs', id: 'editor', title: 'Editor', panes: [pane('doc', 'Document')] },
          { type: 'tabs', id: 'inspector', title: 'Inspector', panes: [pane('props', 'Properties')] },
        ],
      },
    });
    const split = (): DockSplitNode => model.getLayout().root as DockSplitNode;

    const controls = doc.createElement('div');
    controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:1rem;align-items:center';
    const stage = doc.createElement('div');
    const readout = doc.createElement('pre');
    readout.setAttribute('aria-label', 'Split node JSON');
    readout.hidden = false;
    const last = doc.createElement('p');
    last.setAttribute('aria-live', 'polite');

    const sliders = ['Sidebar', 'Editor', 'Inspector'].map((name, index) => {
      const input = doc.createElement('input');
      input.type = 'range';
      input.min = '5';
      input.max = '90';
      input.setAttribute('aria-label', `${name} size (%)`);
      input.addEventListener('input', () => {
        const value = Number(input.value) / 100;
        const current = split().sizes;
        const others = current.reduce((sum, size, k) => (k === index ? sum : sum + size), 0);
        model.setSizes(
          'main',
          current.map((size, k) => (k === index ? value : (size / others) * (1 - value))),
        );
      });
      const label = doc.createElement('label');
      label.append(`${name} `, input);
      return { input, label };
    });

    const sync = (): void => {
      const node = split();
      node.sizes.forEach((size, index) => {
        const slider = sliders[index];
        const pct = Math.round(size * 100);
        if (slider && Number(slider.input.value) !== pct) slider.input.value = String(pct);
      });
      readout.textContent = JSON.stringify(
        {
          type: node.type,
          id: node.id,
          orientation: node.orientation,
          sizes: node.sizes.map((size) => Number(size.toFixed(4))),
          children: node.children.map((child) => child.id),
        },
        null,
        2,
      );
    };
    model.on('layoutChange', (event) => {
      last.textContent = `Last layoutChange reason: ${event.reason}`;
      sync();
    });

    controls.append(
      demoSelect(doc, 'Orientation', ['horizontal', 'vertical'], 'horizontal', (value) =>
        model.setOrientation('main', value === 'vertical' ? 'vertical' : 'horizontal'),
      ),
      ...sliders.map((slider) => slider.label),
      demoButton(doc, 'Equalize', () => model.setSizes('main', [1, 1, 1])),
      demoToggle(doc, 'Live JSON readout', true, (checked) => {
        readout.hidden = !checked;
      }),
    );
    target.append(controls, stage, last, readout);
    mountDock(stage, model, { label: 'Split example' });
    sync();
  },
} satisfies Example;