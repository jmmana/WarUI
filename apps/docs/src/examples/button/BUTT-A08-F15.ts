import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F15',
  title: 'Focus stability',
  description:
    'focus-fallback receives focus when the focused button is disabled or removed.',
  expectedBehavior: 'Focus moves to the field instead of the page.',
  markup: `<war-button focus-fallback="note">Delete</war-button> <input id="note" aria-label="Note">`,
  setup(stage, log) {
    const button = stage.querySelector('war-button') as HTMLElement & {
      disabled: boolean;
    };
    button.addEventListener('war-click', () => {
      button.disabled = true;
      log('disabled');
    });
  },
});
