import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F06',
  'Forms and state integration',
  'The current slide fills a form field; the store can move the viewer.',
  {
    setup: ({ s, stage, el, button }) => {
      const form = el('form');
      const field = el('input', '', {
        name: 'cover',
        readonly: '',
        'aria-label': 'Chosen slide',
        value: '1',
      }) as HTMLInputElement;
      form.append(field, el('button', 'Reset', { type: 'reset' }));
      stage.append(form);
      s.addEventListener('war-change', (event) => {
        const { index } = (event as CustomEvent<{ index: number }>).detail;
        field.value = String(index + 1);
      });
      form.addEventListener('reset', () => s.goTo(0));
      button('Store: show slide 3', () => s.goTo(2));
    },
    code: "s.addEventListener('war-change', (e) => (field.value = String(e.detail.index + 1)));\nform.addEventListener('reset', () => s.goTo(0));",
  },
);
