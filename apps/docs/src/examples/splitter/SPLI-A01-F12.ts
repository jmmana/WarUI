import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F12',
  'Disabled and locked dividers',
  'disabled locks every divider; locked-dividers locks chosen ones.',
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
      button('Lock divider 1', async () => {
        s.lockedDividers = [0];
        await s.updateComplete;
        log(`divider 1 moved: ${s.nudge(0, 40)}`);
        log(`divider 2 moved: ${s.nudge(1, 40)}`);
      });
      button('Disable all', async () => {
        s.disabled = true;
        await s.updateComplete;
        log(`divider 2 moved: ${s.nudge(1, 40)}`);
      });
      button('Unlock', () => {
        s.disabled = false;
        s.lockedDividers = [];
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\nbutton('Lock divider 1', async () => { s.lockedDividers = [0]; await s.updateComplete; log(`divider 1 moved: ${s.nudge(0, 40)}`); log(`divider 2 moved: ${s.nudge(1, 40)}`); });\nbutton('Disable all', async () => { s.disabled = true; await s.updateComplete; log(`divider 2 moved: ${s.nudge(1, 40)}`); });\nbutton('Unlock', () => { s.disabled = false; s.lockedDividers = []; });",
  },
);
