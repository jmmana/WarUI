import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F01',
  title: 'Native button semantics and type defaults',
  description: 'A native button with type="button" by default.',
  expectedBehavior: 'Only the submit button submits the form.',
  markup: `<form><war-button>Plain</war-button> <war-button type="submit">Submit</war-button></form>`,
  setup(stage, log) {
    stage.querySelector('form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      log('submitted');
    });
  },
});
