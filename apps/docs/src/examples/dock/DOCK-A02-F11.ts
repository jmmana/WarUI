import {
  dockResizeExample,
  pane,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.25, 0.75],
    [
      { ...pane('sidebar', 'Sidebar'), collapsible: true, collapsedSize: 0 },
      pane('main', 'Main'),
    ],
  ),
  splitters: [{ collapseTarget: 'before' }],
});

export default dockResizeExample(
  'DOCK-A02-F11',
  'Collapse and restore on double-click',
  'Double-click the splitter, or press Enter on it, to hide the sidebar; again to bring it back at its size.',
  layout,
  {
    setup: ({ s, button, log }) => {
      for (const type of ['war-collapse', 'war-expand'])
        s.addEventListener(type, (event) =>
          log(
            `${type} ${(event as CustomEvent<{ nodeId: string }>).detail.nodeId}`,
          ),
        );
      button('Collapse sidebar', () => s.collapsePane('sidebar'));
      button('Expand sidebar', () => s.expandPane('sidebar'));
      button('Toggle collapse on double-click', () => {
        s.collapseOnDoubleClick = !s.collapseOnDoubleClick;
        log(`collapseOnDoubleClick ${s.collapseOnDoubleClick}`);
      });
    },
    code: "// child of a split: { collapsible: true, collapsedSize: 0 }\n// split: { splitters: [{ collapseTarget: 'before' }] }\nawait s.collapsePane('sidebar');\nawait s.expandPane('sidebar');",
  },
);
