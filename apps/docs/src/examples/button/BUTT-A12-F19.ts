import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A12-F19',
  title: 'Touch target on mobile WebViews',
  description:
    'hit-area keeps a small button at a 44px touch target without changing its visual size.',
  expectedBehavior:
    'The log shows the visual box next to the hit-area token each button resolves.',
  markup: `<war-button size="xs">Tiny</war-button><war-button size="xs" hit-area="aaa">Tiny, 44px target</war-button>`,
  setup(stage, log) {
    setTimeout(() => {
      const rows = buttonsIn(stage).map((b) => {
        const base = b.shadowRoot?.querySelector<HTMLElement>('[part=base]');
        const height = Math.round(base?.getBoundingClientRect().height ?? 0);
        const hit = base?.style.getPropertyValue('--_btn-hit-area') || 'none';
        return `${height}px visual, hit area ${hit}`;
      });
      log(rows.join(' | '));
    }, 50);
  },
});
