import type { Example } from '../../lib/examples.js';
import {
  createDockModel,
  MIN_SIZE,
  resizeDividerByKey,
  type DockLayout,
  type DockModel,
} from '@warlockcode/warui-core';
import { button, select, toggle } from '../../lib/dock-demo.js';

const source = `import { createDockModel } from '@warlockcode/warui-core';

const model = createDockModel({
  root: {
    type: 'split',
    id: 'split',
    orientation: 'horizontal',
    sizes: [0.2, 0.6, 0.2],
    children: [
      { type: 'tabs', id: 'sidebar' },
      { type: 'tabs', id: 'editor' },
      { type: 'tabs', id: 'inspector' },
    ],
  },
});

model.on('layoutChange', (event) => console.log(event.reason));

// Values are rescaled to sum to 1. Call once when a drag ends.
model.setSizes('split', [1, 3, 1]);
console.log(model.getLayout().root.sizes);
`;

const names = ['Sidebar', 'Editor', 'Inspector'];

const initial: DockLayout = {
  root: {
    type: 'split',
    id: 'split',
    orientation: 'horizontal',
    sizes: [0.2, 0.6, 0.2],
    children: names.map((name) => ({
      type: 'tabs',
      id: name.toLowerCase(),
      activePaneId: name.toLowerCase(),
      panes: [{ id: name.toLowerCase(), kind: 'tool' as const, title: name }],
    })),
  },
};

export default {
  featureId: 'DOCK-A01-F02',
  title: 'Split nodes: orientation and proportional sizes',
  description:
    'A split node arranges its children horizontally or vertically and stores each child share of the space in the model.',
  expectedBehavior:
    'Dragging a divider, using the arrow keys on it, or moving a slider updates the visual layout and the sizes array in the readout. Switching orientation re-flows the children while keeping their proportions, order and ids. A divider drag emits layoutChange once when it ends.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Node type',
      name: "type: 'split'",
      description: 'Arranges children in a row or column.',
    },
    {
      kind: 'Property',
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      description: "Defaults to 'horizontal' (with a warning if invalid).",
    },
    {
      kind: 'Property',
      name: 'sizes',
      type: 'number[]',
      description:
        'One fraction per child. Always normalized to sum to 1. A length mismatch falls back to equal distribution with a warning; zero or negative values are clamped to the minimum.',
    },
    {
      kind: 'Method',
      name: 'setSizes',
      type: '(nodeId: string, sizes: number[]) => void',
      description:
        "Rescales the values proportionally and emits one layoutChange with reason 'resize'. Does nothing if the sizes are unchanged.",
    },
    {
      kind: 'Function',
      name: 'resizeDividerByKey',
      type: '(sizes, dividerIndex, key, shiftKey?, minSize?) => number[]',
      description:
        'Keyboard resize: arrows move 1% (Shift: 10%), Home and End collapse to the minimum or maximum.',
    },
    {
      kind: 'Event',
      name: 'layoutChange',
      type: 'LayoutChangeEvent',
      description: "Emitted with reason 'resize' after a size change.",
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
    let model: DockModel = createDockModel(initial);
    const panes: HTMLElement[] = [];
    const dividers: HTMLElement[] = [];
    const sliders: HTMLInputElement[] = [];

    const stage = doc.createElement('div');
    const readout = doc.createElement('pre');
    readout.setAttribute('aria-label', 'Split node (JSON)');

    const sizesNow = (): number[] =>
      (model.getLayout().root.sizes as number[] | undefined) ?? [];

    const paint = (sizes: readonly number[]): void => {
      const root = model.getLayout().root;
      panes.forEach((pane, i) => {
        pane.style.flex = `${sizes[i] ?? 0} 1 0`;
      });
      dividers.forEach((divider, i) => {
        const a = sizes[i] ?? 0;
        const total = a + (sizes[i + 1] ?? 0);
        divider.setAttribute('aria-valuenow', String(Math.round(a * 100)));
        divider.setAttribute('aria-valuemin', String(Math.round(MIN_SIZE * 100)));
        divider.setAttribute(
          'aria-valuemax',
          String(Math.round((total - MIN_SIZE) * 100)),
        );
      });
      sliders.forEach((slider, i) => {
        slider.value = String(Math.round((sizes[i] ?? 0) * 100));
      });
      const { children, ...node } = root;
      readout.textContent = JSON.stringify(
        {
          ...node,
          sizes: sizes.map((v) => Math.round(v * 10000) / 10000),
          children: (children ?? []).map((c) => c.id),
        },
        null,
        2,
      );
    };

    const makeDivider = (index: number, vertical: boolean): HTMLElement => {
      const divider = doc.createElement('div');
      divider.setAttribute('role', 'separator');
      divider.setAttribute('aria-orientation', vertical ? 'horizontal' : 'vertical');
      divider.setAttribute('aria-label', `Resize ${names[index] ?? ''}`);
      divider.tabIndex = 0;
      divider.style.cssText = `flex:0 0 6px;background:currentColor;opacity:0.5;touch-action:none;cursor:${
        vertical ? 'row-resize' : 'col-resize'
      }`;
      divider.addEventListener('keydown', (event) => {
        if (
          !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(
            event.key,
          )
        ) {
          return;
        }
        event.preventDefault();
        model.setSizes(
          'split',
          resizeDividerByKey(sizesNow(), index, event.key, event.shiftKey),
        );
      });
      divider.addEventListener('pointerdown', (event) => {
        divider.setPointerCapture(event.pointerId);
        const start = sizesNow();
        const origin = vertical ? event.clientY : event.clientX;
        const extent = (vertical ? stage.clientHeight : stage.clientWidth) || 1;
        const a = start[index] ?? 0;
        const total = a + (start[index + 1] ?? 0);
        let live = start;
        const move = (e: PointerEvent): void => {
          const delta = ((vertical ? e.clientY : e.clientX) - origin) / extent;
          const next = Math.min(Math.max(a + delta, MIN_SIZE), total - MIN_SIZE);
          live = [...start];
          live[index] = next;
          live[index + 1] = total - next;
          paint(live);
        };
        const up = (): void => {
          divider.removeEventListener('pointermove', move);
          divider.removeEventListener('pointerup', up);
          model.setSizes('split', live);
        };
        divider.addEventListener('pointermove', move);
        divider.addEventListener('pointerup', up);
      });
      return divider;
    };

    const build = (): void => {
      const root = model.getLayout().root;
      const vertical = root.orientation === 'vertical';
      stage.style.cssText = `display:flex;flex-direction:${
        vertical ? 'column' : 'row'
      };block-size:12rem;border:1px solid currentColor`;
      stage.replaceChildren();
      panes.length = 0;
      dividers.length = 0;
      (root.children ?? []).forEach((child, index) => {
        if (index > 0) {
          const divider = makeDivider(index - 1, vertical);
          dividers.push(divider);
          stage.append(divider);
        }
        const pane = doc.createElement('div');
        pane.setAttribute('role', 'group');
        pane.setAttribute('aria-label', child.panes?.[0]?.title ?? child.id ?? '');
        pane.style.cssText = 'overflow:hidden;min-inline-size:0;padding:0.25rem';
        pane.textContent = child.panes?.[0]?.title ?? child.id ?? '';
        panes.push(pane);
        stage.append(pane);
      });
      paint(sizesNow());
    };

    const bind = (): void => {
      model.on('layoutChange', () => paint(sizesNow()));
    };

    names.forEach((name, i) => {
      const label = doc.createElement('label');
      const slider = doc.createElement('input');
      slider.type = 'range';
      slider.min = '5';
      slider.max = '90';
      slider.setAttribute('aria-label', `${name} size`);
      slider.addEventListener('input', () => {
        const current = sizesNow();
        const wanted = Number(slider.value) / 100;
        const rest = 1 - (current[i] ?? 0);
        model.setSizes(
          'split',
          current.map((size, j) =>
            j === i
              ? wanted
              : rest > 0
                ? (size * (1 - wanted)) / rest
                : (1 - wanted) / (current.length - 1),
          ),
        );
      });
      sliders.push(slider);
      label.append(`${name} `, slider);
      target.append(label);
    });

    target.prepend(
      select(
        doc,
        'Orientation',
        [
          { value: 'horizontal', label: 'Horizontal' },
          { value: 'vertical', label: 'Vertical' },
        ],
        (value) => {
          const layout = model.getLayout();
          model = createDockModel({
            ...layout,
            root: { ...layout.root, orientation: value },
          });
          bind();
          build();
        },
      ),
      button(doc, 'Equalize', () =>
        model.setSizes('split', [1 / 3, 1 / 3, 1 / 3]),
      ),
      toggle(doc, 'Live JSON readout', true, (checked) => {
        readout.hidden = !checked;
      }),
    );
    target.append(stage, readout);
    bind();
    build();
  },
} satisfies Example;