import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F09',
    title: 'Currency and unit localisation',
    description:
      'Formats currency values (`currency`) and measurement units (`unit`, `unitSystem`) according to locale rules, with full unit names in assistive text.',
    expectedBehavior:
      'Changing currency or unit system updates symbol placement, unit conversion, and accessible spoken unit names.',
    controls: [
      choice('mode', 'Format mode', 'eur', ['eur', 'usd', 'km-metric', 'km-imperial']),
    ],
    render(target, { mode }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Localized metrics'],
        ['show-count', true],
        ['value', 'Sample report text'],
      ];
      if (mode === 'eur') {
        attrs.push(['locale', 'de-DE'], ['currency', 'EUR']);
      } else if (mode === 'usd') {
        attrs.push(['locale', 'en-US'], ['currency', 'USD']);
      } else if (mode === 'km-metric') {
        attrs.push(['locale', 'en-US'], ['unit', 'kilometer'], ['unit-system', 'metric']);
      } else {
        attrs.push(['locale', 'en-US'], ['unit', 'kilometer'], ['unit-system', 'imperial']);
      }
      const el = textArea(doc, '', attrs) as HTMLElement & {
        formatQuantity?: (amount: number) => string;
      };
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `Formatted sample (100): ${el.formatQuantity?.(100) ?? ''}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Localized metrics'],
      ['locale', 'de-DE'],
      ['currency', 'EUR'],
      ['show-count', true],
    ]),
);
