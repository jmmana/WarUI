import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F09',
  'High contrast and forced colours',
  'In forced colours the dividers use system colours. forced-colors="active" previews it.',
  {
    setup: ({ s, log, button }) => {
      const bar = () =>
        s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
      button('Preview', async () => {
        s.forcedColors = 'active';
        await s.updateComplete;
        log(getComputedStyle(bar()).backgroundColor);
      });
      button('Normal', () => {
        s.forcedColors = 'auto';
      });
    },
    code: "const bar = () => s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\nbutton('Preview', async () => { s.forcedColors = 'active'; await s.updateComplete; log(getComputedStyle(bar()).backgroundColor); });\nbutton('Normal', () => { s.forcedColors = 'auto'; });",
  },
);
