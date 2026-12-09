import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F10',
  'Proportional and fixed resize modes',
  'distribution moves only the neighbours, pushes further panes, or shares the change proportionally.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        ...['Nav', 'Main', 'Info'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-min': '60px',
            'data-collapsible': '',
          }),
        ),
      );
      for (const mode of ['push', 'neighbors', 'proportional'] as const)
        button(mode, async () => {
          s.distribution = mode;
          s.reset();
          await s.updateComplete;
          s.nudge(0, 220);
          await s.updateComplete;
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\nfor (const mode of ['push', 'neighbors', 'proportional'] as const) button(mode, async () => { s.distribution = mode; s.reset(); await s.updateComplete; s.nudge(0, 220); await s.updateComplete; sizes(); });",
  },
);
