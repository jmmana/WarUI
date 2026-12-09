import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F01',
  'Role and accessible name',
  'The viewer has a role and a name that includes its label.',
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
