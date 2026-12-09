import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F01',
  'Role and accessible name',
  'The signature pad has a role and a name that includes its label.',
  {
    setup: async ({ s, log, button }) => {
      button('Read', async () => {
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelector<HTMLElement>('svg')!.getAttribute('role')}: ${s.shadowRoot!.querySelector<HTMLElement>('svg')!.getAttribute('aria-label')}`,
        );
      });
    },
    code: "button('Read', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelector<HTMLElement>('svg')!.getAttribute('role')}: ${s.shadowRoot!.querySelector<HTMLElement>('svg')!.getAttribute('aria-label')}`); });",
  },
);
