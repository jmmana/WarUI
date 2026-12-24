import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (resizePolicy: string): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.25, 0.5, 0.25],
    [
      { ...pane('files', 'Files'), resizePriority: 2 },
      { ...pane('editor', 'Editor'), resizePriority: 1, maxSize: '600px' },
      { ...pane('outline', 'Outline'), resizePriority: 3 },
    ],
  ),
  resizePolicy,
});

export default dockResizeExample(
  'DOCK-A02-F08',
  'Container-resize space distribution policy',
  'With priority the editor takes each change of width until it reaches its limit, then the next pane does.',
  () => layout('priority'),
  {
    setup: ({ s, button }) => {
      for (const policy of ['proportional', 'priority', 'first', 'last'])
        button(`Policy ${policy}`, () => showLayout(s, layout(policy)));
      for (const width of [600, 800, 1000])
        button(`Width ${width}px`, () => (s.style.inlineSize = `${width}px`));
    },
    code: "{ type: 'split', resizePolicy: 'priority' } // 'proportional' (default), 'first', 'last'\n{ type: 'tabs', resizePriority: 1 } // lowest number absorbs first",
  },
);
