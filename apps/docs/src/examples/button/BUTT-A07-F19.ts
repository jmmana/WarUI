import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F19',
  title: 'Toggle group in a form',
  description:
    'name and required make the selection part of the form; reset restores the default.',
  expectedBehavior:
    'Submit sends the selected value; an empty required group blocks it.',
  markup: `<form><war-button-group label="Plan" name="plan" mode="single" default-value="Free" required><war-button>Free</war-button><war-button>Team</war-button></war-button-group><war-button type="submit">Send</war-button> <war-button type="reset" variant="outlined">Reset</war-button></form>`,
  setup(stage, log) {
    const form = stage.querySelector('form');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      log(`plan=${String(new FormData(form).get('plan'))}`);
    });
  },
});
