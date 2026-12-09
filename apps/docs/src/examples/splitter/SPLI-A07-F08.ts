import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F08',
  'Tooltips and hover content',
  'show-size displays the position on hover and on keyboard focus.',
  {
    attributes: [['show-size', true]],
    setup: ({ s, log, button }) => {
      const bar = () =>
        s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
      button('Focus the divider', () => {
        bar().focus({ focusVisible: true } as FocusOptions);
        const tip = bar().querySelector('.tip')!;
        log(`tooltip ${tip.textContent} (${getComputedStyle(tip).visibility})`);
      });
    },
    code: "const bar = () => s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\nbutton('Focus the divider', () => { bar().focus({ focusVisible: true } as FocusOptions); const tip = bar().querySelector('.tip')!; log(`tooltip ${tip.textContent} (${getComputedStyle(tip).visibility})`); });",
  },
);
