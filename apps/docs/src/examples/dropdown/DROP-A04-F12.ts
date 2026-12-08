import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F12',
  'Form association',
  'The value is submitted with the form and restored by reset.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
      ['name', 'fruit'],
      ['required', true],
    ],
    setup: ({ drop, stage, log, el }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      const form = el('form') as HTMLFormElement;
      form.append(
        drop,
        el('button', 'Submit', { type: 'submit' }),
        el('button', 'Reset', { type: 'reset' }),
      );
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(
          `valid ${drop.checkValidity()} data ${JSON.stringify([...new FormData(form)])}`,
        );
      });
      stage.append(form);
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\nconst form = el('form') as HTMLFormElement;\nform.append(drop, el('button', 'Submit', { type: 'submit' }), el('button', 'Reset', { type: 'reset' }));\nform.addEventListener('submit', (event) => {\n  event.preventDefault();\n  log(`valid ${drop.checkValidity()} data ${JSON.stringify([...new FormData(form)])}`);\n});\nstage.append(form);",
  },
);
