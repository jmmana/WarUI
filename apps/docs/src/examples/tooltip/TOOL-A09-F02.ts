import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F02',
  title: 'Translatable strings',
  description:
    'Every built-in text can be replaced per tooltip with `messages` or `setMessages()`; missing keys fall back to English.',
  expectedBehavior:
    'Pick a language: the loading and severity texts change; keys without a translation stay in English.',
  controls: [choice('language', 'Language', 'es', ['en', 'es', 'fr'])],
  render(target, { language }) {
    const { button, tip } = demo(target);
    tip(button('Estado'), {
      type: 'warning',
      loading: true,
      locale: String(language),
      content: 'Revisa los datos.',
      open: true,
    });
  },
  source: '<button>Estado</button>',
  attributes: [
    ['locale', 'es'],
    ['type', 'warning'],
    ['loading', true],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'messages',
      type: 'Record<string, Record<string, unknown>>',
      description: 'Message catalogs by language, on top of the built-in ones.',
    },
  ],
});
