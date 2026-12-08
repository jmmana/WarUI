import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F17',
  title: 'Localised loading state announcement',
  description:
    'The loading string is announced once through a polite live region that carries lang.',
  expectedBehavior:
    'The log shows one announcement with the resolved language.',
  markup: `<war-button locale="de" announce-loaded>Senden</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setProps(button, {
      labels: { loading: 'Wird gesendet', loaded: 'Gesendet' },
      onActivate: pending(1200),
    });
    button?.addEventListener('click', () => {
      const read = () => {
        const region = stage.ownerDocument.querySelector<HTMLElement>(
          '[data-war-button-live=polite]',
        );
        log(`lang=${region?.lang ?? ''}: ${region?.textContent ?? ''}`);
      };
      setTimeout(read, 50);
      setTimeout(read, 1400);
    });
  },
});
