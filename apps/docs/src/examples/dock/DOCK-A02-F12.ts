import type { Example } from '../../lib/examples.js';
import { createSplitView } from '../../lib/split-demo.js';

const source = `import { createSplitResizer } from '@warlockcode/warui-core';

const split = createSplitResizer({
  before: { id: 'editor', size: 220, minSize: 80 },
  after: {
    id: 'panel',
    size: 180,
    minSize: 120,
    collapsible: true,
    collapsedSize: 0,
    collapseThreshold: 60, // below 60px on release: collapse
  },
});

split.on('collapse', (e) => console.log('collapsed', e.paneId));
split.on('expand', (e) => console.log('expanded', e.paneId));

split.startDrag();
split.dragTo(370);                  // panel wants 30px: held at minSize, preview shown
console.log(split.getCollapsePreview()); // 'panel'
split.endDrag();                    // released below the threshold: collapses
`;

export default {
  featureId: 'DOCK-A02-F12',
  title: 'Auto-collapse below a drag threshold',
  description:
    'Dragging a pane below a collapse threshold snaps it shut on release, and dragging a collapsed pane back past the threshold expands it.',
  expectedBehavior:
    'Between minSize and the threshold the panel holds at minSize. Below the threshold a collapse preview shows, and releasing the pointer collapses the panel. Dragging a collapsed panel past the threshold expands it straight to minSize. Keyboard resizing never auto-collapses; press Enter on the splitter to collapse.',
  status: 'experimental',
  controls: [
    {
      name: 'threshold',
      label: 'collapseThreshold (px, minSize is 120)',
      type: 'number',
      default: 60,
      min: 0,
      max: 200,
    },
    {
      name: 'preview',
      label: 'Preview snap indicator',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'mode',
      label: 'Resize mode',
      type: 'select',
      default: 'live',
      options: [
        { value: 'live', label: 'Live' },
        { value: 'ghost', label: 'Ghost' },
      ],
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'pane.collapseThreshold',
      type: 'number',
      description:
        'Releasing a drag below this size collapses the pane. Values above minSize are clamped to minSize and reported through the warn option. Ignored on fixed or non-collapsible panes.',
    },
    {
      kind: 'Property',
      name: 'pane.collapsible',
      type: 'boolean',
      description: 'Required for auto-collapse.',
    },
    {
      kind: 'Method',
      name: 'getCollapsePreview',
      type: '() => string | null',
      description: 'Id of the pane that collapses if the drag ended now, otherwise null.',
    },
    {
      kind: 'Event',
      name: 'collapse / expand',
      type: '{ paneId, sizeBefore, sizeAfter, sizes }',
      description:
        'Fire when the drag ends. They are committed on release in both live and ghost mode, so Escape never leaves a pane collapsed.',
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
    const warning = doc.createElement('p');
    warning.setAttribute('role', 'status');
    const view = createSplitView(doc, {
      orientation: 'vertical',
      thickness: 360,
      before: { id: 'editor', size: 220, minSize: 80 },
      after: {
        id: 'panel',
        size: 180,
        minSize: 120,
        collapsible: true,
        collapsedSize: 0,
        collapseThreshold: typeof values.threshold === 'number' ? values.threshold : 60,
      },
      collapseTarget: 'after',
      resizeMode: values.mode === 'ghost' ? 'ghost' : 'live',
      showCollapsePreview: values.preview !== false,
      warn: (message) => {
        warning.textContent = `Warning: ${message}`;
      },
    });
    target.append(view.element, warning);
  },
} satisfies Example;