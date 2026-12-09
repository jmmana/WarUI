import { maskedDemo } from '../../lib/masked-input-demo.js';
import { choice } from '../../lib/element-example.js';

const names = ['Zoe', 'Åsa', 'Anna', 'Örjan', 'Ärlig'];

/** Shortens a label to `max` characters (not UTF-16 units) with an ellipsis. */
const abbreviate = (text: string, locale: string, max = 5): string => {
  const parts = [
    ...new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(text),
  ];
  return parts.length <= max
    ? text
    : `${parts
        .slice(0, max)
        .map((part) => part.segment)
        .join('')}…`;
};

export default maskedDemo(
  'MASK-A09-F10',
  'Locale-aware sorting and labels',
  'Names are sorted with the rules of the chosen locale, and the typed label is shortened without cutting a letter in two. The sorting is done by the page with Intl.Collator; the field supplies the text.',
  {
    controls: [choice('locale', 'Locale', 'sv', ['sv', 'de', 'es', 'en'])],
    fields: [[['mask', '**********']]],
    props: (values) => ({ lang: String(values.locale) }),
    readout: ([field], _library) => {
      const locale = field!.lang || 'sv';
      const order = [...names]
        .sort(new Intl.Collator(locale).compare)
        .join(', ');
      return `locale=${locale} order: ${order} | label: ${abbreviate(field!.value, locale)}`;
    },
    check: {
      type: 'Åsabcdefgh',
      expect: 'order: Anna, Zoe, Åsa, Ärlig, Örjan | label: Åsabc…',
    },
  },
);
