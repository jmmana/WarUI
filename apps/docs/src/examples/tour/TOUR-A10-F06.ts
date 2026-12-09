import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F06',
  'Forms and state integration',
  'The current step fills a form field; Reset returns the tour to the first step.',
  {
    setup: ({ s, stage, el }) => {
      const form = el('form');
      const field = el('input', '', {
        name: 'step',
        readonly: '',
        'aria-label': 'Current step',
      }) as HTMLInputElement;
      form.append(field, el('button', 'Reset', { type: 'reset' }));
      stage.append(form);
      s.addEventListener('war-step-change', () => {
        field.value = String(s.getState().index + 1);
      });
      form.addEventListener('reset', () => void s.goTo(0));
    },
    code: "tour.addEventListener('war-step-change', () => (field.value = String(tour.getState().index + 1)));\nform.addEventListener('reset', () => tour.goTo(0));",
  },
);
