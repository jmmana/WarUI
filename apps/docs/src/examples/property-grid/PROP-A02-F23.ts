import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const WORDS: Record<string, Record<string, string>> = {
  en: { name: 'Name', size: 'Size', group: 'General', small: 'Small' },
  de: {
    name: 'Bezeichnung',
    size: 'Größe',
    group: 'Allgemein',
    small: 'Klein',
  },
  ar: { name: 'الاسم', size: 'الحجم', group: 'عام', small: 'صغير' },
};

const example: Example = {
  featureId: 'PROP-A02-F23',
  title: 'Translated descriptor text',
  description:
    'labelKey, descriptionKey, categoryKey, option labelKey and messageKey are turned into text by translateText(key, params, context). No i18n library is needed; load the dictionaries beforehand, a promise is not text.',
  expectedBehavior:
    'Changing the locale changes every text and the alphabetical order, and Arabic reads right to left. A missing key falls back to the literal label.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en',
      options: ['en', 'de', 'ar'].map((value) => ({ label: value, value })),
    },
    {
      name: 'marks',
      label: 'Mark missing keys',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'remove',
      label: 'Remove one word',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.locale = 'de';\ngrid.translateText = (key) => dictionary[grid.locale][key];\ngrid.descriptors = { name: { labelKey: 'name', categoryKey: 'group' } };\ngrid.value = { name: 'x' };",
  ),
  async render(target, values) {
    const locale = String(values['locale']);
    const words = { ...WORDS[locale] };
    if (values['remove']) delete words['size'];
    await renderPropertyGrid(target, {
      locale,
      showMissingKeys: Boolean(values['marks']),
      sortMode: 'alphabetical',
      translateText: (key) => words[key],
      descriptors: {
        title: { labelKey: 'name', categoryKey: 'group' },
        size: {
          labelKey: 'size',
          label: 'Size',
          categoryKey: 'group',
          options: [{ value: 's', label: 'S', labelKey: 'small' }],
        },
      },
      value: { title: 'x', size: 's' },
    });
  },
};

export default example;
