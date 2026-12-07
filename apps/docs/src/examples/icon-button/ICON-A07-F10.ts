import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import {
  sortIconButtonLabels,
  abbreviateIconButtonLabel,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'sortIconButtonLabels() orders text by the locale collator and abbreviateIconButtonLabel() shortens labels on letter boundaries.',
    expectedBehavior: 'Order and abbreviations follow the locale.',
    controls: [choice('locale', 'Locale', 'sv', ['en', 'sv', 'de', 'es'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const locale = String(v.locale);
      const sorted = sortIconButtonLabels(
        ['\u00e4pple', 'zebra', 'apple', '\u00f6l', 'ci\u00e9n'],
        locale,
      );
      const buttons = sorted.map((name) =>
        iconButton(doc, abbreviateIconButtonLabel(name, 4, locale), [
          ['icon', 'tag'],
          ['show-label', true],
          ['locale', locale],
        ]),
      );
      target.append(row(doc, ...buttons), readout(doc, sorted.join(', ')));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Apple'],
      ['icon', 'tag'],
      ['locale', 'sv'],
    ]),
);
