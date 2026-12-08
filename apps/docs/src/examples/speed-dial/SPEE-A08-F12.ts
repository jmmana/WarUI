import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F12',
  'Safe usage inside <form> without accidental form submission',
  'Inside a form the dial and its actions never submit it.',
  {
    setup: async ({ d, stage, log, button, el }) => {
      const form = el('form') as HTMLFormElement;
      stage.append(form);
      form.append(el('input', '', { name: 'q', value: 'typed text' }), d);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log('SUBMITTED');
      });
      button('Open and choose an action', async () => {
        d.openDial();
        await d.updateComplete;
        d.shadowRoot?.querySelector<HTMLElement>('[data-action]')?.click();
        log('form not submitted');
      });
    },
    code: "const form = el('form') as HTMLFormElement;\nstage.append(form);\nform.append(el('input', '', { name: 'q', value: 'typed text' }), d);\nform.addEventListener('submit', (event) => { event.preventDefault(); log('SUBMITTED'); });\nbutton('Open and choose an action', async () => { d.openDial(); await d.updateComplete; d.shadowRoot?.querySelector<HTMLElement>('[data-action]')?.click(); log('form not submitted'); });",
  },
);
