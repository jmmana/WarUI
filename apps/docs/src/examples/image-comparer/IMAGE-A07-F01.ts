import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F01',
  'Role and accessible name',
  'The comparer has a role and a name that includes its label.',
  {
    setup: async ({ s, stage, log, button }) => {
      button('Read', async () => {
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelector<HTMLElement>('[part=stage]')!.getAttribute('role')}: ${s.shadowRoot!.querySelector<HTMLElement>('[part=stage]')!.getAttribute('aria-label')}`,
        );
      });
    },
    code: "button('Read', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelector<HTMLElement>('[part=stage]')!.getAttribute('role')}: ${s.shadowRoot!.querySelector<HTMLElement>('[part=stage]')!.getAttribute('aria-label')}`); });",
  },
);
