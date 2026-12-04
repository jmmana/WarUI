import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  panel,
} from '../../lib/collapse-framework-example.js';

const messages = {
  en: ['Details', 'More information.'],
  fr: ['Détails', 'Plus d’informations.'],
  ar: ['التفاصيل', 'مزيد من المعلومات.'],
} as const;

export default frameworkExample(
  {
    featureId: 'COLL-A08-F07',
    title: 'Server markup and client upgrade',
    description:
      'Server markup keeps the label and content in light DOM, so the page reads correctly before the module loads.',
    expectedBehavior:
      'The server and upgraded views show the same localized text and the same open state.',
    controls: [choice('locale', 'Locale', 'en', Object.keys(messages))],
    async render(target, { locale }) {
      const lang = locale === 'fr' || locale === 'ar' ? locale : 'en';
      const [label, content] = messages[lang];
      const { renderCollapseHtml } =
        await import('@warlockcode/warui/components/collapse/framework');
      const doc = target.ownerDocument;
      const dir = lang === 'ar' ? 'rtl' : 'ltr';
      const server = doc.createElement('div');
      server.setAttribute('aria-label', 'Server view');
      server.innerHTML = renderCollapseHtml({
        label,
        content,
        open: true,
        lang,
        dir,
        tag: 'section',
      });
      const client = doc.createElement('div');
      client.setAttribute('aria-label', 'Upgraded view');
      client.innerHTML = renderCollapseHtml({
        label,
        content,
        open: true,
        lang,
        dir,
      });
      target.append(server, client);
      await import('@warlockcode/warui/components/collapse/war-collapse');
      const upgraded = client.firstElementChild;
      if (upgraded && 'updateComplete' in upgraded)
        await (upgraded as { updateComplete: Promise<boolean> }).updateComplete;
      panel(target, 'Content comparison').value =
        server.textContent === client.textContent
          ? 'Server and client text match'
          : 'Text differs';
    },
  },
  {
    html: `<!-- Produced on the server by renderCollapseHtml() -->
<war-collapse open lang="en"><strong slot="label">Details</strong><p>More information.</p></war-collapse>
<script type="module" src="https://ui.warlockcode.com/assets/war-collapse.mjs"></script>`,
  },
);
