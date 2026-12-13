import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';
import type { WarAccordionMetaFormat } from '@warlockcode/warui';

export default accordionExample({
  id: 'ACCO-A07-F14',
  title: 'Locale-formatted header metadata',
  expected:
    'Dates expose machine-readable datetime values. Relative dates refresh every minute. Unsupported calendar options fall back to runtime defaults; invalid dates use the translated placeholder.',
  controls: [
    choice('locale', 'Locale', 'fa', ['en', 'fa', 'ar-EG', 'hi', 'th']),
    choice('digits', 'Numbering system', 'native', [
      'default',
      'latn',
      'native',
    ]),
    choice('dateStyle', 'Date style', 'medium', [
      'short',
      'medium',
      'long',
      'relative',
    ]),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.locale = String(values.locale);
    accordion.numberingSystem =
      values.digits === 'default' ? '' : String(values.digits);
    accordion.metaFormat = {
      dateStyle: values.dateStyle as WarAccordionMetaFormat['dateStyle'],
    };
    accordion.items = [
      { id: 'news', header: 'Archive', content: 'Published articles' },
    ];
    accordion.headerMeta = {
      news: { count: 123456, date: new Date(Date.now() - 3 * 86400000) },
    };
    log(
      'Raw date and count remain unchanged. Intl uses the selected locale calendar; pass calendar and metaFormat.date.timeZone to override.',
    );
    button('Update date without remounting', () => {
      accordion.headerMeta = { news: { count: 123456, date: new Date() } };
    });
  },
});
