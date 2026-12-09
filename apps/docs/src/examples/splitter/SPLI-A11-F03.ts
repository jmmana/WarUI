import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F03',
  'Incremental updates and animation',
  'Only changed panes report a resize, and changes can animate.',
  {
    attributes: [['animate', true]],
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        ...['A', 'B', 'C'].map((n) => el('div', n, { 'data-title': n })),
      );
      const seen: number[] = [];
      s.addEventListener('war-pane-resize', (event) =>
        seen.push((event as CustomEvent<{ pane: number }>).detail.pane),
      );
      button('Move divider 1', async () => {
        seen.length = 0;
        s.nudge(0, 30);
        await s.updateComplete;
        log(`resized panes: ${seen.join(', ')}`);
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['A', 'B', 'C'].map((n) => el('div', n, { 'data-title': n })));\nconst seen: number[] = [];\ns.addEventListener('war-pane-resize', (event) => seen.push((event as CustomEvent<{ pane: number }>).detail.pane));\nbutton('Move divider 1', async () => { seen.length = 0; s.nudge(0, 30); await s.updateComplete; log(`resized panes: ${seen.join(', ')}`); });",
  },
);
