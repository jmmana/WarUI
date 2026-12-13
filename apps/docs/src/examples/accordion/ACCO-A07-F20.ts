import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A07-F20',
  title: 'Server direction hydration contract',
  expected:
    'Send identical dir, locale, expanded IDs and ssrDirHint on server and client. Without a hint the simulation starts LTR. Native details in this illustrative snapshot remain usable without JavaScript.',
  controls: [
    check('ssr', 'Simulate SSR', true),
    check('hint', 'Direction hint provided', true),
    {
      name: 'delay',
      label: 'Hydration delay (ms)',
      type: 'number',
      default: 1000,
      min: 0,
      max: 5000,
    },
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.locale = 'he';
    accordion.ssrDirHint = values.hint ? 'rtl' : undefined;
    accordion.dir = values.hint ? 'rtl' : 'ltr';
    accordion.defaultExpanded = ['news'];
    accordion.items = [{ id: 'news', header: 'חדשות', content: 'תוכן העמוד' }];
    if (values.ssr) {
      const snapshot = document.createElement('details');
      snapshot.open = true;
      snapshot.dir = values.hint ? 'rtl' : 'ltr';
      snapshot.lang = 'he';
      const summary = document.createElement('summary');
      summary.textContent = 'חדשות';
      snapshot.append(summary, 'תוכן העמוד');
      accordion.before(snapshot);
      setTimeout(() => {
        if (accordion.isConnected) {
          accordion.dir = 'rtl';
          log(
            values.hint
              ? 'Direction preserved during simulated hydration.'
              : 'Direction flipped: provide ssrDirHint on both server and client.',
          );
        }
      }, Number(values.delay));
    }
    log(
      'Simulation only: production SSR uses Lit declarative shadow DOM. An SSR accordion without hydration is readable; use native details for script-free interaction.',
    );
    button('Hydrate now', () => {
      accordion.dir = 'rtl';
    });
  },
});
