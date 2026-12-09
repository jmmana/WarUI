import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F06',
  'Focus management between panes',
  'F6 moves focus from pane to pane, and focusPane() from code.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...['Nav', 'Main', 'Info'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-min': '60px',
            'data-collapsible': '',
          }),
        ),
      );
      const where = () =>
        log(
          `focus in pane ${s.shadowRoot!.activeElement?.closest('.pane')?.getAttribute('aria-label')}`,
        );
      button('focusPane(1)', async () => {
        await s.updateComplete;
        s.focusPane(1);
        where();
      });
      button('Focus pane 2, then F6', async () => {
        await s.updateComplete;
        s.focusPane(1);
        s.shadowRoot!.activeElement!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'F6',
            bubbles: true,
            composed: true,
          }),
        );
        where();
      });
    },
    code: "s.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\nconst where = () => log(`focus in pane ${s.shadowRoot!.activeElement?.closest('.pane')?.getAttribute('aria-label')}`);\nbutton('focusPane(1)', async () => { await s.updateComplete; s.focusPane(1); where(); });\nbutton('Focus pane 2, then F6', async () => { await s.updateComplete; s.focusPane(1); s.shadowRoot!.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F6', bubbles: true, composed: true })); where(); });",
  },
);
