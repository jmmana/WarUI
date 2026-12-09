import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F06',
  title: 'Theme Switching Without Component Re-Renders',
  description:
    'A theme attribute on a scope element recolours every button with no component update.',
  expectedBehavior: 'The log shows zero pending updates after the switch.',
  markup: `<war-button>One</war-button><war-button>Two</war-button><war-button>Three</war-button><war-button>Switch theme</war-button>`,
  setup(stage, log) {
    const all = buttonsIn(stage);
    const toggle = all[3];
    toggle?.addEventListener('click', () => {
      stage.dataset.warTheme =
        stage.dataset.warTheme === 'brand' ? 'base' : 'brand';
      stage.style.setProperty(
        '--war-button-background',
        stage.dataset.warTheme === 'brand'
          ? 'var(--war-color-neutral-container)'
          : '',
      );
      queueMicrotask(() => {
        const pending = all.filter(
          (b) =>
            (b as HTMLElement & { isUpdatePending: boolean }).isUpdatePending,
        ).length;
        log(
          `theme=${stage.dataset.warTheme ?? ''}, buttons re-rendering: ${pending}`,
        );
      });
    });
  },
});
