import {
  dockResizeExample,
  formatShares,
  pane,
  split,
} from '../../lib/dock-resize-example.js';

const layout = () =>
  split(
    'root',
    'horizontal',
    [0.2, 0.5, 0.3],
    [pane('first', 'First'), pane('second', 'Second'), pane('third', 'Third')],
  );

export default dockResizeExample(
  'DOCK-A02-F21',
  'Right-to-left layout support',
  'From right to left the panes mirror and arrows still move the splitter the way they point; sizes stay in logical order.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      const readout = el('output', 'First 20.0% | Second 50.0% | Third 30.0%');
      readout.setAttribute('aria-label', 'Sizes in logical order');
      stage.append(readout);
      stage.append(
        el('p', 'Arrow Right moves the focused splitter to the right.'),
      );
      s.addEventListener('war-resize-end', () => {
        readout.textContent = formatShares(s);
      });
      for (const dir of ['ltr', 'rtl', 'auto'])
        button(`Direction ${dir}`, () => s.setAttribute('dir', dir));
      s.setAttribute('dir', 'rtl');
    },
    code: "s.dir = 'rtl';\n// detail.sizesAfter and getLayout() keep the logical order",
  },
);
