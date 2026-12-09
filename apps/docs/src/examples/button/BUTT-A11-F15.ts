import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F15',
  title: 'Layout-Stable Loading State Swap',
  description:
    'Loading keeps the label in the flow and overlays the spinner, so the width does not change.',
  expectedBehavior: 'The logged width is identical before and after loading.',
  markup: `<war-button>Save changes</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    button?.addEventListener('click', () => {
      const before = button.getBoundingClientRect().width;
      setProps(button, { loading: true });
      setTimeout(() => {
        log(
          `width before ${Math.round(before)}px, while loading ${Math.round(button.getBoundingClientRect().width)}px`,
        );
        setProps(button, { loading: false });
      }, 100);
    });
  },
});
