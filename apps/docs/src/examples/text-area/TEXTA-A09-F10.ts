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
    featureId: 'TEXTA-A09-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'Sorts text and labels using `Intl.Collator` (`collator`) for locale-specific alphabet rules and abbreviates long labels grapheme-safely via `abbreviate`.',
    expectedBehavior:
      'Switching locale changes collation order (`sv-SE` vs `de-DE`) and preserves full label text in tooltips when abbreviated.',
    controls: [choice('locale', 'Locale', 'sv-SE', ['sv-SE', 'de-DE', 'es-ES'])],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const sampleLabels = ['Zebra', 'Äpple', 'Öl', 'Álvaro', 'Apple'];
      const el = textArea(doc, '', [
        ['label', 'Internationalization Notes and Documentation'],
        ['locale', String(locale)],
        ['abbreviate', '20'],
      ]) as HTMLElement & {
        sortLabels?: (labels: readonly string[]) => string[];
      };
      const status = readout(doc);
      queueMicrotask(() => {
        const sorted = el.sortLabels?.(sampleLabels) ?? sampleLabels;
        status.textContent = `Sorted (${String(locale)}): ${sorted.join(', ')}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Internationalization Notes and Documentation'],
      ['locale', 'sv-SE'],
      ['abbreviate', '20'],
    ]),
);
