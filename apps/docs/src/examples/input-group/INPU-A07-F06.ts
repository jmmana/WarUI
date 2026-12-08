import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F06',
  'Item-level semantics',
  'Code boxes expose their name, value and position.',
  {
    attributes: [
      ['label', 'Code'],
      ['pattern', 'otp'],
      ['length', '4'],
    ],
    setup: ({ g, log, button }) => {
      g.value = '12';
      button('Inspect', () =>
        g
          .shadowRoot!.querySelectorAll('input')
          .forEach((i) =>
            log(
              `${i.getAttribute('aria-label')} "${i.value}" ${i.getAttribute('aria-posinset')}/${i.getAttribute('aria-setsize')}`,
            ),
          ),
      );
    },
    code: "g.value = '12';\nbutton('Inspect', () => g.shadowRoot!.querySelectorAll('input').forEach((i) => log(`${i.getAttribute('aria-label')} \"${i.value}\" ${i.getAttribute('aria-posinset')}/${i.getAttribute('aria-setsize')}`)));",
  },
);
