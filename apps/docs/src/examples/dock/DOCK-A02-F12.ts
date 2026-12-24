import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (collapseThreshold = 60): DockNode =>
  split(
    'root',
    'vertical',
    [0.6, 0.4],
    [
      pane('editor', 'Editor'),
      {
        ...pane('panel', 'Panel'),
        collapsible: true,
        collapsedSize: 0,
        minSize: 120,
        collapseThreshold,
      },
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F12',
  'Auto-collapse below a drag threshold',
  'The panel stops at 120px; drag further, past the threshold, and release to collapse it. Drag back to open it.',
  () => layout(),
  {
    setup: ({ s, stage, button }) => {
      const preview = s.ownerDocument.createElement('style');
      preview.textContent =
        'war-dock-manager::part(divider)[data-collapse-preview] { outline: 3px dashed currentColor; }';
      stage.append(preview);
      for (const threshold of [30, 60, 100])
        button(`Threshold ${threshold}px`, () =>
          showLayout(s, layout(threshold)),
        );
      button('Open panel', () => s.expandPane('panel'));
    },
    code: '// child of a split\n{ collapsible: true, minSize: 120, collapseThreshold: 60 }\n// while the pointer is past the threshold the splitter has data-collapse-preview',
  },
);
