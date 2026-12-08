import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F07',
  'Form integration',
  'A selectable dropdown submits its value with a form and can be required.',
  {
    setup: ({ d, stage, log, button, el }) => {
      const form = el('form') as HTMLFormElement;
      stage.append(form);
      form.append(d);
      d.setAttribute('name', 'priority');
      d.selectable = true;
      d.required = true;
      d.items = [
        { id: 'low', label: 'Low' },
        { id: 'high', label: 'High' },
      ];
      button('Submit', () =>
        log(
          `valid: ${d.checkValidity()}, priority=${String(new FormData(form).get('priority') ?? '')}`,
        ),
      );
      button('Reset', () => form.reset());
    },
    code: "const form = el('form') as HTMLFormElement;\nstage.append(form);\nform.append(d);\nd.setAttribute('name', 'priority');\nd.selectable = true;\nd.required = true;\nd.items = [{ id: 'low', label: 'Low' }, { id: 'high', label: 'High' }];\nbutton('Submit', () => log(`valid: ${d.checkValidity()}, priority=${String(new FormData(form).get('priority') ?? '')}`));\nbutton('Reset', () => form.reset());",
  },
);
