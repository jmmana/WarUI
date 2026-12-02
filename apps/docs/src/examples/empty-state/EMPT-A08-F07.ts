import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  panel,
} from '../../lib/empty-state-framework-example.js';

const messages = {
  en: ['No results', 'Try a different search.'],
  fr: ['Aucun résultat', 'Essayez une autre recherche.'],
  ar: ['لا توجد نتائج', 'جرّب بحثًا آخر.'],
} as const;

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F07',
    title: 'Server markup and client upgrade',
    description:
      'Render localized semantic content in the light DOM so it is readable before the module loads.',
    expectedBehavior:
      'The static and upgraded views display the same localized heading and description.',
    controls: [choice('locale', 'Locale', 'en', Object.keys(messages))],
    async render(target, { locale }) {
      const lang = locale === 'fr' || locale === 'ar' ? locale : 'en';
      const [title, body] = messages[lang];
      const doc = target.ownerDocument;
      function content() {
        const heading = doc.createElement('h2');
        heading.slot = 'title';
        heading.textContent = title;
        const description = doc.createElement('p');
        description.slot = 'body';
        description.textContent = body;
        return [heading, description] as const;
      }
      const staticView = doc.createElement('section');
      staticView.setAttribute('aria-label', 'Static view');
      staticView.lang = lang;
      staticView.dir = lang === 'ar' ? 'rtl' : 'ltr';
      staticView.append(...content());
      const clientView = doc.createElement('war-empty-state');
      clientView.lang = staticView.lang;
      clientView.dir = staticView.dir;
      clientView.setAttribute('aria-label', 'Upgraded view');
      clientView.append(...content());
      target.append(staticView, clientView);
      await import('@warlockcode/warui/components/empty-state/war-empty-state');
      await clientView.updateComplete;
      const result = panel(target, 'Content comparison');
      result.value =
        staticView.textContent === clientView.textContent
          ? 'Content matches'
          : 'Content differs';
    },
  },
  {
    html: `<war-empty-state lang="fr">
  <h2 slot="title">Aucun résultat</h2>
  <p slot="body">Essayez une autre recherche.</p>
</war-empty-state>
<script type="module" src="https://ui.warlockcode.com/assets/war-empty-state.mjs"></script>`,
  },
);
