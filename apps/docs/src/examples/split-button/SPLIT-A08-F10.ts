import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F10',
  'Form validation & disabled submit integration inside forms',
  'A disabled submit button never submits its form.',
  {
    setup: ({ d, stage, log, button, el }) => {
      const form = el('form') as HTMLFormElement;
      stage.append(form);
      const input = el('input', '', {
        placeholder: 'Type a title',
        required: '',
      }) as HTMLInputElement;
      form.append(input, d);
      d.type = 'submit';
      d.disabled = true;
      input.addEventListener('input', () => {
        d.disabled = !input.value;
      });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log('submitted');
      });
      button('Disable only the menu', () => {
        d.menuDisabled = !d.menuDisabled;
      });
    },
    code: "const form = el('form') as HTMLFormElement;\nstage.append(form);\nconst input = el('input', '', { placeholder: 'Type a title', required: '' }) as HTMLInputElement;\nform.append(input, d);\nd.type = 'submit';\nd.disabled = true;\ninput.addEventListener('input', () => { d.disabled = !input.value; });\nform.addEventListener('submit', (event) => { event.preventDefault(); log('submitted'); });\nbutton('Disable only the menu', () => { d.menuDisabled = !d.menuDisabled; });",
  },
);
