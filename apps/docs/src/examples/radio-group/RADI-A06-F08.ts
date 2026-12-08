import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F08', {
  title: 'Summary of the chosen option',
  text: 'A linked summary follows the choice and can be templated.',
  props: {
    summaryTemplate: (option) =>
      option ? `Your plan: ${option.label}` : 'Nothing chosen yet',
  },
});
