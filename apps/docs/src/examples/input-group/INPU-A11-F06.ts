import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F06',
  'Lazy loading of features',
  'An unknown pattern is loaded the first time it is used.',
  {
    attributes: [['label', 'Lazy pattern']],
    setup: async ({ g, log, button }) => {
      button('Use the "iban" pattern', () => {
        g.patternLoader = async (name) => {
          log(`loading ${name}…`);
          await new Promise((done) => setTimeout(done, 600));
          return {
            parts: [{ name: 'value', placeholder: 'IBAN' }],
            prefix: '🏦',
          };
        };
        g.pattern = 'iban';
      });
    },
    code: "button('Use the \"iban\" pattern', () => { g.patternLoader = async (name) => { log(`loading ${name}\u2026`); await new Promise((done) => setTimeout(done, 600)); return { parts: [{ name: 'value', placeholder: 'IBAN' }], prefix: '\ud83c\udfe6' }; }; g.pattern = 'iban'; });",
  },
);
