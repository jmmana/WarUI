import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F08',
  title: 'Locale switching at run time',
  description:
    'Language, direction and formats change while the tooltip is open; state and focus stay and one event reports the change.',
  expectedBehavior:
    'Switch the locale: text, direction and number format change and the tooltip stays open.',
  controls: [choice('locale', 'Locale', 'ar', ['en', 'ar', 'es', 'he', 'de'])],
  render(target, { locale }) {
    const { button, tip, output } = demo(target);
    const log = output('No change yet');
    const tooltip = tip(button('Pedidos'), {
      value: 1234.5,
      loading: true,
      locale: String(locale),
      open: true,
    });
    tooltip.addEventListener('war-locale-change', (event) => {
      const { locale: next, direction } = (event as CustomEvent).detail;
      log.textContent = `Changed to ${next} (${direction})`;
    });
  },
  source: '<button>Pedidos</button>',
  attributes: [
    ['locale', 'ar'],
    ['value', '1234.5'],
    ['loading', true],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'locale',
      type: 'BCP 47',
      description:
        'Language, direction and formatting of the tooltip; war-locale-change reports changes.',
    },
  ],
});
