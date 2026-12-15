import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F06',
  'Floating and detached panes',
  'With floatable, a pane header gets a button that detaches the pane into a window you can drag or move with the arrow keys. Escape or the return button puts it back where it was.',
  {
    attributes: [['floatable', true]],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-float', (event) => {
        const { pane, floating, x, y } = (
          event as CustomEvent<{
            pane: number;
            floating: boolean;
            x: number;
            y: number;
          }>
        ).detail;
        log(`pane ${pane} ${floating ? `floats at ${x}, ${y}` : 'returned'}`);
      });
      button('Float Editor', () => s.float(1, 60, 40));
      button('Return Editor', () => s.unfloat(1));
    },
    code: '<war-splitter floatable></war-splitter>\n<script>\n  await splitter.float(1, 60, 40); // pane, x, y\n  await splitter.unfloat(1);\n</script>',
  },
);
