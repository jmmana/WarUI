import { buttonMarkup } from '../../lib/button-markup-example.js';
import {
  buttonsIn,
  setProps,
  watchDevWarnings,
} from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F11',
  title: 'Dev warning configuration, deduplication and production stripping',
  description:
    'Warnings fire once per signature and only when development is on.',
  expectedBehavior: 'Re-rendering never repeats a warning.',
  markup: `<war-button icon-only>x</war-button><war-button>Re-render</war-button>`,
  setup(stage, log) {
    watchDevWarnings(stage, log);
    const [icon, rerender] = buttonsIn(stage);
    rerender?.addEventListener('click', () => {
      setProps(icon, { label: '' });
      icon?.toggleAttribute('data-refresh');
    });
  },
});
