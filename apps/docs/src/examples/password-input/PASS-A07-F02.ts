import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F02',
  'Translatable strings',
  'The messages property overrides any built-in string.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
    ],
    properties: {
      messages: {
        passwordShow: 'Afficher',
        passwordStrength: 'Force : {level}',
        passwordField: 'Mot de passe',
        passwordLevel1: 'faible',
      },
    },
    sample: 'sunshine7',
  },
);
