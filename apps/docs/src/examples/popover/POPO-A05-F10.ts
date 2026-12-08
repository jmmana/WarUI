import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F10',
  'Validation message popover',
  'Submit an empty field: the messages appear next to it and are announced.',
  {
    attributes: [
      ['variant', 'validation'],
      ['trigger', 'manual'],
      ['severity', 'danger'],
    ],
    setup: ({ pop, anchor, stage, el }) => {
      const input = el('input', '', {
        'aria-label': 'Email',
        type: 'email',
        required: '',
      }) as HTMLInputElement;
      anchor.textContent = 'Check';
      stage.prepend(input);
      anchor.addEventListener('click', () => {
        pop.anchor = input;
        pop.validationMessages = input.checkValidity()
          ? []
          : [input.validationMessage || 'Enter an email'];
        void (input.checkValidity() ? pop.hide() : pop.show());
      });
    },
    code: "const input = el('input', '', { 'aria-label': 'Email', type: 'email', required: '' }) as HTMLInputElement;\nanchor.textContent = 'Check';\nstage.prepend(input);\nanchor.addEventListener('click', () => {\n  pop.anchor = input;\n  pop.validationMessages = input.checkValidity() ? [] : [input.validationMessage || 'Enter an email'];\n  void (input.checkValidity() ? pop.hide() : pop.show());\n});",
  },
);
