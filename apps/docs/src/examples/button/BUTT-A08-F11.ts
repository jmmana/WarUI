import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F11',
  title: 'Result announcements',
  description:
    'A pressHandler result shows and announces success or error text.',
  expectedBehavior: 'Success is polite and error assertive.',
  markup: `<war-button success-text="Saved" error-text="Save failed" feedback-duration="2000">Save</war-button>`,
  setup(stage, log) {
    const button = stage.querySelector('war-button') as HTMLElement & {
      onActivate?: () => Promise<void>;
    };
    button.onActivate = () => Promise.resolve();
  },
});
