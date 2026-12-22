import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F08',
  'Tooltips and hover content',
  'show-size displays the position on hover and on keyboard focus.',
  {
    attributes: [['show-size', true]],
    setup: async ({ s, log, button }) => {
      const bar = () =>
        s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
      // The size tooltip loads on demand; wait while the element is connected.
      await s.updateComplete;
      button('Focus the divider', () => {
        bar().focus({ focusVisible: true } as FocusOptions);
        const tip = bar().querySelector('.tip')!;
        log(`tooltip ${tip.textContent} (${getComputedStyle(tip).visibility})`);
      });
    },
    code: "const bar = () => s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\nawait s.updateComplete;\nbutton('Focus the divider', () => { bar().focus({ focusVisible: true } as FocusOptions); const tip = bar().querySelector('.tip')!; log(`tooltip ${tip.textContent} (${getComputedStyle(tip).visibility})`); });",
  },
);
