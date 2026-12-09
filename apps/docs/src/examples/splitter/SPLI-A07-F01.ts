import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F01',
  'Role and accessible name',
  'Dividers are separators named after the panes they resize, with a value.',
  {
    setup: ({ s, log, button }) => {
      const bar = () =>
        s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
      button('Read', () =>
        log(
          `${bar().getAttribute('role')} "${bar().getAttribute('aria-label')}" ${bar().getAttribute('aria-valuetext')}`,
        ),
      );
    },
    code: "const bar = () => s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\nbutton('Read', () => log(`${bar().getAttribute('role')} \"${bar().getAttribute('aria-label')}\" ${bar().getAttribute('aria-valuetext')}`));",
  },
);
