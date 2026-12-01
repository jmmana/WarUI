import type { Example } from '../../lib/examples.js';
import { button } from '../../lib/dock-demo.js';
import { createSplitView } from '../../lib/split-demo.js';

const source = `import { createSplitResizer } from '@warlockcode/warui-core';

const split = createSplitResizer({
  before: { id: 'sidebar', size: 220, minSize: 120, collapsible: true, collapsedSize: 0 },
  after: { id: 'main', size: 420, minSize: 160 },
  collapseOnDoubleClick: true,
  collapseTarget: 'before',
});

split.on('collapse', (e) => console.log(e.paneId, e.sizeBefore, e.sizeAfter));
split.on('expand', (e) => console.log(e.paneId, e.sizeBefore, e.sizeAfter));

split.handleDoubleClick();      // collapse; a second call restores the exact size
split.handleKeyDown('Enter');   // same toggle from the keyboard
split.collapsePane('sidebar');  // same result as the gesture
split.expandPane('sidebar');
`;

export default {
  featureId: 'DOCK-A02-F11',
  title: 'Collapse and restore on double-click',
  description:
    'Double-clicking a splitter collapses a designated neighbour pane to its collapsed size, and double-clicking again restores the previous size.',
  expectedBehavior:
    'A double-click collapses the target pane and the splitter stays visible at the edge. A second double-click restores the exact pre-collapse size, clamped to the current constraints. Dragging a collapsed splitter outward expands the pane. Enter on the focused splitter toggles collapse, and the splitter exposes aria-expanded. Collapsing a pane that holds focus moves focus to the splitter.',
  status: 'experimental',
  controls: [
    {
      name: 'collapseOnDoubleClick',
      label: 'collapseOnDoubleClick',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'target',
      label: 'Collapse target',
      type: 'select',
      default: 'before',
      options: [
        { value: 'before', label: 'Sidebar (before)' },
        { value: 'after', label: 'Main (after)' },
      ],
    },
    {
      name: 'collapsedSize',
      label: 'collapsedSize (px)',
      type: 'number',
      default: 0,
      min: 0,
      max: 48,
    },
    { name: 'animate', label: 'Animate', type: 'checkbox', default: false },
  ],
  api: [
    {
      kind: 'Property',
      name: 'pane.collapsible',
      type: 'boolean',
      description: 'Allows the pane to collapse.',
    },
    {
      kind: 'Property',
      name: 'pane.collapsedSize',
      type: 'number',
      description: 'Size in px while collapsed (default 0). minSize is ignored while collapsed.',
    },
    {
      kind: 'Option',
      name: 'collapseTarget',
      type: "'before' | 'after'",
      description: 'Pane collapsed by the double-click gesture.',
    },
    {
      kind: 'Option',
      name: 'collapseOnDoubleClick',
      type: 'boolean',
      description: 'Enables the double-click gesture (default true). Enter always toggles.',
    },
    {
      kind: 'Method',
      name: 'collapsePane / expandPane',
      type: '(paneId: string) => boolean',
      description:
        'Programmatic equivalents of the gesture. Only one pane is collapsed at a time; collapsing one restores the other.',
    },
    {
      kind: 'Event',
      name: 'collapse / expand',
      type: '{ paneId, sizeBefore, sizeAfter, sizes }',
      description: 'Fires with the pane id and its sizes before and after the change.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const collapsedSize = typeof values.collapsedSize === 'number' ? values.collapsedSize : 0;
    const view = createSplitView(doc, {
      orientation: 'horizontal',
      thickness: 160,
      before: {
        id: 'sidebar',
        size: 220,
        minSize: 120,
        maxSize: 400,
        collapsible: true,
        collapsedSize,
      },
      after: { id: 'main', size: 420, minSize: 160, collapsible: true, collapsedSize },
      collapseOnDoubleClick: values.collapseOnDoubleClick !== false,
      collapseTarget: values.target === 'after' ? 'after' : 'before',
      animate: values.animate === true,
    });
    const actions = doc.createElement('div');
    actions.append(
      button(doc, 'collapsePane(sidebar)', () => {
        view.resizer.collapsePane('sidebar');
      }),
      button(doc, 'expandPane(sidebar)', () => {
        view.resizer.expandPane('sidebar');
      }),
    );
    target.append(view.element, actions);
  },
} satisfies Example;