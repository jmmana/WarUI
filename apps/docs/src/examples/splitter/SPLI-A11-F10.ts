import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F10',
  'Test hooks and stable selectors',
  'data-testid and parts give tests stable selectors.',
  {
    setup: ({ s, stage, log, button }) => {
      s.testid = 'workspace';
      button('Find it', async () => {
        await s.updateComplete;
        const found = stage.querySelector('[data-testid=workspace]')!;
        log(
          `${found.tagName.toLowerCase()}: ${found.shadowRoot!.querySelectorAll('[part=pane]').length} panes`,
        );
      });
    },
    code: "s.testid = 'workspace';\nbutton('Find it', async () => { await s.updateComplete; const found = stage.querySelector('[data-testid=workspace]')!; log(`${found.tagName.toLowerCase()}: ${found.shadowRoot!.querySelectorAll('[part=pane]').length} panes`); });",
  },
);
