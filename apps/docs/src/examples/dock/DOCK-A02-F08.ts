import {
  addField,
  addSelect,
  addWidthSlider,
} from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (resizePolicy: string, priority = [2, 1, 3]): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.25, 0.5, 0.25],
    [
      { ...pane('files', 'Files'), resizePriority: priority[0] },
      {
        ...pane('editor', 'Editor'),
        resizePriority: priority[1],
        maxSize: '600px',
      },
      { ...pane('outline', 'Outline'), resizePriority: priority[2] },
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
    setup: ({ s, stage, el }) => {
      let policy = 'priority';
      const priority = [2, 1, 3];
      const show = () => showLayout(s, layout(policy, priority));
      const panel = { stage, el };
      addSelect(
        panel,
        'Policy',
        ['priority', 'proportional', 'first', 'last'],
        (value) => {
          policy = value;
          show();
        },
      );
      ['Files', 'Editor', 'Outline'].forEach((name, i) =>
        addField(panel, `${name} priority`, String(priority[i]), (value) => {
          priority[i] = Number(value) || 1;
          show();
        }),
      );
      addWidthSlider(panel, s);
    },
    code: "{ type: 'split', resizePolicy: 'priority' } // 'proportional' (default), 'first', 'last'\n{ type: 'tabs', resizePriority: 1 } // lowest number absorbs first",
  },
);
