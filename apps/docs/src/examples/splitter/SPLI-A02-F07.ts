import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F07',
  'Collapse and expand buttons',
  'collapse-buttons adds a labelled button to the divider.',
  {
    attributes: [['collapse-buttons', true]],
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const click = async () => {
        // The collapse buttons load on demand.
        await s.updateComplete;
        const toggle =
          s.shadowRoot!.querySelector<HTMLButtonElement>('.toggles button')!;
        log(toggle.getAttribute('aria-label'));
        toggle.click();
        await s.updateComplete;
        sizes();
      };
      button('Press the divider button', click);
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst click = async () => { await s.updateComplete; const toggle = s.shadowRoot!.querySelector<HTMLButtonElement>('.toggles button')!; log(toggle.getAttribute('aria-label')); toggle.click(); await s.updateComplete; sizes(); };\nbutton('Press the divider button', click);",
  },
);
