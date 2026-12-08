import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F10',
  title: 'Exposed parts',
  description: '::part() styles internal elements.',
  expectedBehavior: 'The label is underlined from outside.',
  markup: `<style>.parts war-button::part(label){text-decoration:underline}</style><div class="parts"><war-button>Styled label</war-button></div>`,
});
