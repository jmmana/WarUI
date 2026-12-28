import {
  addSelect,
  addSlider,
  addToggle,
} from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (collapseTarget = 'before', collapsedSize = 0): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.25, 0.75],
    [
      { ...pane('sidebar', 'Sidebar'), collapsible: true, collapsedSize },
      { ...pane('main', 'Main'), collapsible: true, collapsedSize },
    ],
  ),
  splitters: [{ collapseTarget }],
});

export default dockResizeExample(
  'DOCK-A02-F11',
  'Collapse and restore on double-click',
  'Double-click the splitter, or press Enter on it, to hide the sidebar; again to bring it back at its size.',
  () => layout(),
  {
    setup: ({ s, stage, el, button, log }) => {
      let target = 'before';
      let collapsedSize = 0;
      const show = () => showLayout(s, layout(target, collapsedSize));
      addSelect(
        { stage, el },
        'Collapse target',
        ['before', 'after'],
        (value) => {
          target = value;
          show();
        },
      );
      addSlider(
        { stage, el },
        'Collapsed size',
        { min: 0, max: 48, value: 0 },
        (value) => {
          collapsedSize = value;
          show();
        },
      );
      for (const type of ['war-collapse', 'war-expand'])
        s.addEventListener(type, (event) =>
          log(
            `${type} ${(event as CustomEvent<{ nodeId: string }>).detail.nodeId}`,
          ),
        );
      let isAnimated = false;
      addToggle({ stage, el }, 'Animate', false, (isOn) => {
        isAnimated = isOn;
      });
      button('Collapse sidebar', () =>
        s.collapsePane('sidebar', { animate: isAnimated }),
      );
      button('Expand sidebar', () =>
        s.expandPane('sidebar', { animate: isAnimated }),
      );
      button('Toggle collapse on double-click', () => {
        s.collapseOnDoubleClick = !s.collapseOnDoubleClick;
        log(`collapseOnDoubleClick ${s.collapseOnDoubleClick}`);
      });
    },
    code: "// child of a split: { collapsible: true, collapsedSize: 0 }\n// split: { splitters: [{ collapseTarget: 'before' }] }\nawait s.collapsePane('sidebar');\nawait s.expandPane('sidebar');",
  },
);
