import { accordionExample } from '../../lib/accordion-example.js';
import { choice, check } from '../../lib/element-example.js';
import type { WarAccordionContentDirMode } from '@warlockcode/warui';

export default accordionExample({
  id: 'ACCO-A07-F13',
  title: 'Per-item direction and language',
  expected:
    'Content-only keeps chrome aligned to the accordion; whole-item mirrors it. Keyboard order follows the accordion direction.',
  controls: [
    choice('dir', 'Accordion direction', 'ltr', ['ltr', 'rtl']),
    choice('mode', 'Item direction mode', 'content-only', [
      'content-only',
      'whole-item',
    ]),
    check('override', 'Per-item override', true),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.dir = String(values.dir);
    accordion.locale = 'en';
    accordion.itemContentDirMode = values.mode as WarAccordionContentDirMode;
    accordion.items = [
      ['English', 'en', 'ltr'],
      ['العربية', 'ar', 'rtl'],
      ['עברית', 'he', 'rtl'],
      ['日本語', 'ja', 'ltr'],
      ['Français', 'fr', 'ltr'],
    ].map(([header, lang, dir], index) => ({
      id: `language-${index}`,
      header,
      content: header,
      ...(values.override ? { lang, dir } : {}),
    }));
    log('Inspect lang on each item and dir on the title and panel content.');
    button('Mirror accordion', () => {
      accordion.dir = accordion.dir === 'rtl' ? 'ltr' : 'rtl';
    });
  },
});
