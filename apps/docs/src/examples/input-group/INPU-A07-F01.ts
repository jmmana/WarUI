import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F01',
  'Role and accessible name',
  'The group and its input have computed names and descriptions.',
  {
    attributes: [
      ['label', 'Price'],
      ['prefix', '$'],
      ['suffix', 'USD'],
      ['helper-text', 'Without taxes'],
    ],
    setup: ({ g, log, button, group }) => {
      button('Read names', () => {
        const box = g.shadowRoot!.querySelector('[role=group]')!;
        const input = g.shadowRoot!.querySelector('input')!;
        log(`group "${box.getAttribute('aria-label')}"`);
        log(
          `input labelled by "${g.shadowRoot!.getElementById('label')!.textContent}"`,
        );
        log(
          `description "${input
            .getAttribute('aria-describedby')!
            .split(' ')
            .map((id) => g.shadowRoot!.getElementById(id)!.textContent!.trim())
            .join(' ')}"`,
        );
      });
    },
    code: "button('Read names', () => { const box = g.shadowRoot!.querySelector('[role=group]')!; const input = g.shadowRoot!.querySelector('input')!; log(`group \"${box.getAttribute('aria-label')}\"`); log(`input labelled by \"${g.shadowRoot!.getElementById('label')!.textContent}\"`); log(`description \"${input.getAttribute('aria-describedby')!.split(' ').map((id) => g.shadowRoot!.getElementById(id)!.textContent!.trim()).join(' ')}\"`); });",
  },
);
