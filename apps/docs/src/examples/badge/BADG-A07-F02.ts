import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F02',
  title: 'Translatable strings',
  description:
    'Built-in texts come from message catalogs per language. messages and setMessages() replace or add texts; invalid templates are rejected and reported, and missing keys fall back to English.',
  expectedBehavior:
    'The spoken name and the dismiss label change with the language.',
  controls: [
    {
      name: 'lang',
      label: 'Language',
      type: 'select',
      default: 'es',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
        { value: 'de', label: 'de' },
      ],
    },
    {
      name: 'override',
      label: 'Override the dismiss text',
      type: 'boolean',
      default: true,
    },
  ],
  apiName: 'messages, setMessages()',
  label: '',
  attributes: (v) => [
    ['dot', true],
    ['dismissible', true],
    ['lang', String(v.lang)],
  ],
  setup: (el, v) => {
    if (v.override) el.setMessages('de', { badgeDismiss: 'Schliessen' });
  },
  readout: (el, v) => [
    `name: ${el.accessibleName}`,
    `dismiss: ${el.formatMessage('badgeDismiss')}`,
    `new: ${el.formatMessage('badgeNew')}`,
  ],
  sourceAttributes: [
    ['dot', true],
    ['dismissible', true],
    ['lang', 'de'],
  ],
  sourceExtra: "badge.setMessages('de', { badgeDismiss: 'Schliessen' });",
});
