import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F11',
  'Resize observers and sizing events',
  'war-pane-resize reports the new width and height of each pane.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-pane-resize', (event) => {
        const d = (
          event as CustomEvent<{ pane: number; width: number; height: number }>
        ).detail;
        log(`pane ${d.pane}: ${d.width}x${d.height}`);
      });
      button('Move', () => {
        s.nudge(0, 40);
      });
      button('Narrow the container', () => {
        s.style.inlineSize = '420px';
      });
      button('Full width', () => {
        s.style.inlineSize = '';
      });
    },
    code: "s.addEventListener('war-pane-resize', (event) => { const d = (event as CustomEvent<{ pane: number; width: number; height: number }>).detail; log(`pane ${d.pane}: ${d.width}x${d.height}`); });\nbutton('Move', () => { s.nudge(0, 40); });\nbutton('Narrow the container', () => { s.style.inlineSize = '420px'; });\nbutton('Full width', () => { s.style.inlineSize = ''; });",
  },
);
