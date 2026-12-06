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
    featureId: 'TEXTA-A09-F06',
    title: 'Numbering systems and digits',
    description:
      'Displays counters and gutter line numbers in the requested `numberingSystem` (`arab`, `deva`, `latn`) while underlying data and events remain plain numbers.',
    expectedBehavior:
      'Changing the numbering system switches displayed digits while `maxLength` and `normalizeInputDigits()` return plain values.',
    controls: [
      choice('system', 'Numbering system', 'arab', ['latn', 'arab', 'deva']),
    ],
    render(target, { system }) {
      const doc = target.ownerDocument;
      const locale =
        system === 'arab' ? 'ar' : system === 'deva' ? 'hi-IN' : 'en';
      const el = textArea(doc, '', [
        ['label', 'Localized digits'],
        ['locale', locale],
        ['numbering-system', String(system)],
        ['show-count', true],
        ['line-numbers', true],
        ['max-length', '١٢٠'],
        ['value', 'Line 1\nLine 2\nOrder ١٢३'],
      ]) as HTMLElement & {
        maxLength?: number;
        normalizeInputDigits?: (text?: string) => string;
      };
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `Plain maxLength: ${String(el.maxLength)} · normalized: "${el.normalizeInputDigits?.('Order ١٢३') ?? ''}"`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Localized digits'],
      ['locale', 'ar'],
      ['numbering-system', 'arab'],
      ['show-count', true],
      ['line-numbers', true],
    ]),
);
