import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { budgetPanel } from '../../lib/combo-pages.js';

type Variant = Record<
  string,
  { initial: { min: number; gzip: number; brotli: number } }
>;
type Sizes = { variants?: Record<string, Variant> };
// Written by scripts/measure-bundles.mjs during the docs build. Absent in unit tests.
const files = import.meta.glob<Sizes>('../../data/bundle-sizes.json', {
  eager: true,
  import: 'default',
});
const sizes = Object.values(files)[0]?.variants?.['combo-box'];

export default warComboBoxExample(
  'COMB-A11-F17',
  'Bundle Size and Feature Checklist',
  'Choose features to get the import snippet and measured sizes; virtual, worker and fuzzy filtering ship inside the core.',
  [['label', 'Country']],
  { panel: (doc) => budgetPanel(doc, sizes) },
);
