import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F06',
  'Mobile drawer and sheet patterns',
  'Below drawer-below the first pane becomes a side drawer with its own button.',
  {
    attributes: [['drawer-below', '500']],
    setup: ({ s, log, button }) => {
      const toggle = () =>
        s.shadowRoot!.querySelector<HTMLButtonElement>('.root > button')!;
      button('Phone width', async () => {
        s.style.inlineSize = '360px';
        await new Promise((done) => setTimeout(done, 150));
        log(`drawer button: ${toggle()?.textContent?.trim()}`);
      });
      button('Open the drawer', async () => {
        toggle()?.click();
        await s.updateComplete;
        log(`expanded ${toggle()?.getAttribute('aria-expanded')}`);
      });
      button('Close it', () => {
        s.toggleDrawer(false);
      });
    },
    code: "const toggle = () => s.shadowRoot!.querySelector<HTMLButtonElement>('.root > button')!;\nbutton('Phone width', async () => { s.style.inlineSize = '360px'; await new Promise((done) => setTimeout(done, 150)); log(`drawer button: ${toggle()?.textContent?.trim()}`); });\nbutton('Open the drawer', async () => { toggle()?.click(); await s.updateComplete; log(`expanded ${toggle()?.getAttribute('aria-expanded')}`); });\nbutton('Close it', () => { s.toggleDrawer(false); });",
  },
);
