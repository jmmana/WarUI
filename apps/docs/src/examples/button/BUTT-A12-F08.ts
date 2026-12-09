import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A12-F08',
  title: 'Native form participation across all adapters',
  description: 'A submit button inside a form submits it natively.',
  expectedBehavior: 'Clicking Send fires the form submit event.',
  markup: `<form><war-button type="submit">Send</war-button></form>`,
  setup(stage, log) {
    const form = stage.querySelector('form');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      log('form submitted by war-button');
    });
  },
});
