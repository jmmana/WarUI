import {
  dockResizeExample,
  formatShares,
  pane,
  showLayout,
  split,
} from '../../lib/dock-resize-example.js';

const layout = () =>
  split(
    'root',
    'horizontal',
    [0.3, 0.7],
    [pane('navigator', 'Navigator'), pane('editor', 'Editor')],
  );

export default dockResizeExample(
  'DOCK-A02-F01',
  'Basic horizontal split with draggable splitter',
  'Drag the splitter: the two panes share the space, and the readout updates when the drag ends.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      const readout = el('output', 'Navigator 30.0% | Editor 70.0%');
      readout.setAttribute('aria-label', 'Pane sizes');
      stage.append(readout);
      s.addEventListener('war-resize-end', () => {
        readout.textContent = formatShares(s);
      });
      button('Reset layout', () => {
        showLayout(s, layout());
        readout.textContent = 'Navigator 30.0% | Editor 70.0%';
      });
    },
    code: "s.layout = { root: { type: 'split', id: 'root', orientation: 'horizontal', sizes: [0.3, 0.7], children: [navigator, editor] } };\ns.addEventListener('war-resize-end', (event) => console.log(event.detail.sizesAfter));",
  },
);
