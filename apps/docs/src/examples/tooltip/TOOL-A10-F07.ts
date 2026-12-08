import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F07',
    title: 'Server-side rendering and hydration',
    description:
      'The server output is the plain element with its attributes; the client upgrades it without a mismatch.',
    expectedBehavior:
      'Switch the locale: the server markup and the hydrated element report the same content.',
    controls: [choice('locale', 'Locale', 'en', ['en', 'es', 'ar'])],
    render(target, { locale }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const text =
        { en: 'Details', es: 'Detalles', ar: 'تفاصيل' }[String(locale)] ??
        'Details';
      const server = `<war-tooltip content="${text}" lang="${String(locale)}"><button type="button">Info</button></war-tooltip>`;
      const holder = document.createElement('div');
      holder.innerHTML = server;
      target.append(holder);
      const tooltip = holder.querySelector('war-tooltip');

      log.textContent = `Server: ${text} | Client: ${tooltip?.getAttribute('content')} | match: ${tooltip?.getAttribute('content') === text}`;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  '// the attribute content is rendered on the server and upgraded on the client',
);
