import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F06',
  'State attributes for styling',
  'The panel and the active item carry data attributes.',
  {
    attributes: [['duration', '200']],
    setup: ({ drop, log }) => {
      drop.addEventListener('war-after-open', () => {
        const root = drop.shadowRoot!;
        log(
          `data-state=${root.querySelector<HTMLElement>('[part="panel"]')?.dataset.state}, active=${root.querySelector<HTMLElement>('[data-active]')?.dataset.id}`,
        );
      });
    },
    code: "drop.addEventListener('war-after-open', () => {\n  const root = drop.shadowRoot!;\n  log(`data-state=${root.querySelector<HTMLElement>('[part=\"panel\"]')?.dataset.state}, active=${root.querySelector<HTMLElement>('[data-active]')?.dataset.id}`);\n});",
  },
);
