import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F06',
  'State attributes for styling',
  'The panel carries data-state and data-placement.',
  {
    attributes: [['duration', '300']],
    setup: ({ pop, log }) => {
      pop.addEventListener('war-after-open', () => {
        const panel =
          pop.shadowRoot?.querySelector<HTMLElement>('[part="panel"]');
        log(
          `data-state=${panel?.dataset.state} data-placement=${panel?.dataset.placement}`,
        );
      });
    },
    code: "pop.addEventListener('war-after-open', () => {\n  const panel = pop.shadowRoot?.querySelector<HTMLElement>('[part=\"panel\"]');\n  log(`data-state=${panel?.dataset.state} data-placement=${panel?.dataset.placement}`);\n});",
  },
);
