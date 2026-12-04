import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F07',
  title: 'Plural-aware messages',
  description:
    'messageFormat is a plural or select template (argument count) that names the badge when it has no label; pluralRules passes Intl.PluralRules options and pluralCategory() returns the category of a count in the current language.',
  expectedBehavior:
    'The accessible name changes form with the count and the language.',
  controls: [
    {
      name: 'count',
      label: 'Count',
      type: 'number',
      default: 1,
      min: 0,
      max: 200,
    },
    {
      name: 'lang',
      label: 'Language',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
        { value: 'ar', label: 'ar' },
        { value: 'ru', label: 'ru' },
      ],
    },
  ],
  apiName: 'messageFormat, pluralRules, pluralCategory()',
  attributes: (v) => [
    ['value', String(v.count)],
    ['lang', String(v.lang)],
  ],
  setup: (el, v) => {
    el.messageFormat = {
      type: 'plural',
      argument: 'count',
      variants: { one: '# unread message', other: '# unread messages' },
    };
  },
  readout: (el, v) => [
    `name: ${el.accessibleName}`,
    `category: ${el.pluralCategory(Number(v.count))}`,
  ],
  sourceAttributes: [
    ['value', '1'],
    ['lang', 'en'],
  ],
  sourceExtra:
    "badge.messageFormat = { type: 'plural', argument: 'count', variants: { one: '# unread message', other: '# unread messages' } };",
});
