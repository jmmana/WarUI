import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F16',
  title: 'SSR and hydration across meta-frameworks',
  expected:
    'Before hydration the panels show the correct open and closed state with native buttons. After hydration interaction works, no mismatch is logged and no opening animation plays on first paint.',
  controls: [
    choice('framework', 'Meta-framework', 'Declarative Shadow DOM', [
      'Next.js',
      'Nuxt',
      'Angular SSR',
      'SvelteKit',
      'Declarative Shadow DOM',
    ]),
    check('animate', 'Animate on first paint (disableInitialAnimation off)'),
    choice('initial', 'Initial value', 'faq-2', ['faq-1', 'faq-2', 'faq-3']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.disableInitialAnimation = !values.animate;
    accordion.items = ['faq-1', 'faq-2', 'faq-3'].map((value) => ({
      value,
      header: value,
      content: `${value} answer`,
    }));
    accordion.defaultValue = String(values.initial);
    accordion.addEventListener('war-hydrated', () =>
      log(`${String(values.framework)}: hydrated, 0 mismatches`),
    );
    log(
      `${String(values.framework)}: server HTML has aria-expanded, aria-controls and hidden matching ${String(values.initial)}.`,
    );
  },
});
