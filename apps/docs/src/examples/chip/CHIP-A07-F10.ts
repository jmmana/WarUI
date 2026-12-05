import {
  chip,
  chipGroup,
  choice,
  groupExample,
  groupSource,
} from '../../lib/chip-example.js';

const ITEMS = ['Zebra', 'Éclair', 'Árbol', 'Apple', 'Ñandú'];

export default groupExample(
  {
    featureId: 'CHIP-A07-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'WarChipGroup.sortByLocale() sorts items with Intl.Collator respecting accents and locale alphabets, while abbreviate truncates labels at grapheme boundaries without losing the full tooltip.',
    expectedBehavior:
      'Click Sort by locale to reorder chips according to the chosen language collation rules.',
    controls: [choice('locale', 'Locale', 'es-ES', ['en-US', 'es-ES', 'sv-SE'])],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [['label', 'Sorted tags']]) as HTMLElement & {
        items?: string[];
        sortByLocale?: (loc?: string) => void;
      };
      group.items = [...ITEMS];

      const abbr = chip(doc, '', [
        ['label', 'Internationalization'],
        ['abbreviate', '10'],
      ]);

      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.textContent = `Sort (${String(locale)})`;
      btn.style.marginBlockStart = 'var(--war-space-sm)';
      btn.addEventListener('click', () => {
        group.sortByLocale?.(String(locale));
      });

      target.append(group, abbr, btn);
    },
  },
  (frame) => groupSource(frame, '', [['label', 'Sorted tags']]),
);
