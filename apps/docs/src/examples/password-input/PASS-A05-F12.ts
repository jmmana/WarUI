import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F12',
  'Descriptions of change over time',
  'war-strength-change gives the previous and new score to describe progress.',
  {
    attributes: [['strength-meter', true]],
    setup: ({ field, button, log }) => {
      field.addEventListener('war-strength-change', (event) => {
        const { previous, score } = (
          event as CustomEvent<{ previous: number; score: number }>
        ).detail;
        log(
          `Strength ${score > previous ? 'rose' : 'fell'} from ${previous} to ${score}`,
        );
      });
      button('Improve', () => (field.value = 'T7#kq!Vz9m@Lp2xR'));
      button('Weaken', () => (field.value = 'abc'));
    },
  },
);
