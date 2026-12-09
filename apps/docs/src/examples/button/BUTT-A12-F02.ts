import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A12-F02',
  title: 'Idiomatic React adapter',
  description:
    '<WarButton> takes onClick, className, ref and rest props like any React component; the live element below is what it renders.',
  expectedBehavior:
    'Clicking logs the click; custom attributes and classes land on the element.',
  markup: `<war-button variant="primary" class="extra" data-testid="save">Save</war-button><war-button>Focus via ref</war-button>`,
  setup(stage, log) {
    const [target, focus] = buttonsIn(stage);
    target?.addEventListener('click', () => log('onClick received a click'));
    focus?.addEventListener('click', () => {
      target?.focus();
      log(`focus moved: ${String(target?.matches(':focus-within'))}`);
    });
  },
});
