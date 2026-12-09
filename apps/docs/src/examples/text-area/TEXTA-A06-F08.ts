import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F08',
    title: 'Multi-language text fields',
    description:
      'Holds translations across multiple data-driven language tabs with completeness indicators, automatic RTL direction, and a unified object output.',
    expectedBehavior:
      'Switching language tabs preserves each translation, applies RTL for Arabic, and updates the combined object.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Product description'],
        ['languages', 'en,es,ar'],
      ]) as HTMLElement & {
        getTranslations?: () => Record<string, string>;
        setTranslations?: (map: Record<string, string>) => void;
      };
      el.setTranslations?.({
        en: 'Ergonomic mechanical keyboard',
        es: 'Teclado mecánico ergonómico',
      });
      const status = readout(doc, 'Switch tabs to edit translations per language.');
      el.addEventListener('war-text-area-translations-change', (e) => {
        const d = (
          e as CustomEvent<{
            completedCount: number;
            totalCount: number;
            translations: Record<string, string>;
          }>
        ).detail;
        status.textContent = `${d.completedCount}/${d.totalCount} filled: ${JSON.stringify(d.translations)}`;
      });
      const bar = actions(doc, [
        {
          label: 'Read translations object',
          onClick: () => {
            status.textContent = JSON.stringify(el.getTranslations?.() ?? {});
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Product description'],
      ['languages', 'en,es,ar'],
    ]),
);
