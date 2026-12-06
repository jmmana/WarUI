import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F10',
  title: 'Locale-aware sorting and labels',
  description:
    "`sortLabels()` orders text by the locale's alphabet and `abbreviate` shortens labels to locale-cased initials.",
  expectedBehavior:
    'Pick a locale: the order of the names and the initials follow its rules.',
  controls: [choice('locale', 'Locale', 'sv', ['sv', 'de', 'tr', 'en'])],
  render(target, { locale }) {
    const { button, tip, output } = demo(target);
    const tooltip = tip(button('ilker ali yilmaz'), {
      content: 'ilker ali yilmaz',
      locale: String(locale),
      maxChars: 8,
      abbreviate: true,
      open: true,
    });
    output(tooltip.sortLabels(['Zebra', 'Ärlig', 'Öl', 'Apa']).join(', '));
  },
  source: '<button>ilker ali yilmaz</button>',
  attributes: [
    ['locale', 'sv'],
    ['abbreviate', true],
    ['max-chars', '8'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'collator',
      type: 'Intl.CollatorOptions',
      description: 'Options of sortLabels().',
    },
  ],
});
