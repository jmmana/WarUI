import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F05',
  'Docking by drop',
  'With dockable, dragging a pane header onto another pane shows an overlay: the edges split, the middle stacks the panes as tabs.',
  {
    attributes: [['dockable', true]],
    setup: ({ s, log, button, el }) => {
      s.append(el('div', 'Console output', { 'data-title': 'Console' }));
      s.addEventListener('war-dock', (event) => {
        const { pane, target, zone } = (
          event as CustomEvent<{ pane: number; target: number; zone: string }>
        ).detail;
        log(`pane ${pane} docked ${zone} on pane ${target}`);
      });
      button('Dock Console left of Files', () => s.dock(2, 0, 'start'));
      button('Dock Console as tab of Editor', () => s.dock(2, 1, 'tab'));
      button('Reset', () => s.reset());
    },
    code: '<war-splitter dockable></war-splitter>\n<script>\n  splitter.addEventListener("war-dock", (e) => console.log(e.detail));\n  await splitter.dock(2, 0, "start"); // or "end" or "tab"\n</script>',
  },
);
