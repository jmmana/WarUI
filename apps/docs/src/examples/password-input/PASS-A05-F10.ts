import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F10',
  'Reduced motion',
  'The meter transition is removed when the system asks for less motion.',
  {
    attributes: [['strength-meter', true]],
    setup: ({ field, button }) => {
      button('Strong sample', () => (field.value = 'T7#kq!Vz9m@Lp2xR'));
      button('Weak sample', () => (field.value = 'abc'));
    },
  },
);
