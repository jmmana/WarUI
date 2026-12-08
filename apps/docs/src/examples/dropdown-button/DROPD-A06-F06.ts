import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F06',
  'State attributes for styling',
  'data-state on the host names the current state for your CSS.',
  {
    setup: async ({ d, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          'war-dropdown-button[data-state="open"]{outline:3px dashed;outline-offset:4px}',
        ),
      );
      d.closeOnOutside = false;
      button('Read data-state', () => log(d.dataset.state ?? ''));
      button('Open', async () => {
        await d.show();
        log(d.dataset.state ?? '');
      });
    },
    code: "stage.append(el('style', 'war-dropdown-button[data-state=\"open\"]{outline:3px dashed;outline-offset:4px}'));\nd.closeOnOutside = false;\nbutton('Read data-state', () => log(d.dataset.state ?? ''));\nbutton('Open', async () => { await d.show(); log(d.dataset.state ?? ''); });",
  },
);
