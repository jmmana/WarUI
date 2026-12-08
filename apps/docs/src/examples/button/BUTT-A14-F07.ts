import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F07',
  title: 'Typed ref forwarding and imperative handle',
  description:
    'The element exposes focus(), getState() and setState() as its imperative handle.',
  expectedBehavior: 'The buttons run each imperative method on the target.',
  markup: `<war-button>Target</war-button><war-button>focus()</war-button><war-button>setState(loading)</war-button>`,
  setup(stage, log) {
    const [target, focusButton, loadingButton] = buttonsIn(
      stage,
    ) as (HTMLElement & {
      getState(): { state: string };
      setState(state: string): boolean;
    })[];
    focusButton?.addEventListener('click', () => {
      target?.focus();
      log(`focused, state=${target?.getState().state ?? ''}`);
    });
    loadingButton?.addEventListener('click', () => {
      target?.setState('loading');
      log(`state=${target?.getState().state ?? ''}`);
      setTimeout(() => {
        target?.setState('idle');
        log(`state=${target?.getState().state ?? ''}`);
      }, 800);
    });
  },
});
