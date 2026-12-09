import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F11',
  title: 'Class slots for per-part class injection',
  description:
    'classes merges consumer classes onto the root, label, icons and spinner.',
  expectedBehavior:
    'The inspector shows library parts carrying the added classes.',
  markup: `<war-button>Classes</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setProps(button, { classes: { root: 'my-root', label: 'my-label' } });
    setTimeout(() => {
      const root = button?.shadowRoot;
      log(
        `root: ${root?.querySelector('[part=base]')?.className ?? ''} | label: ${root?.querySelector('[part=label]')?.className ?? ''}`,
      );
    }, 50);
  },
});
