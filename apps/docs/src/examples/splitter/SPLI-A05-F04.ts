import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F04',
  'Lazy and deferred pane content',
  'A data-lazy pane builds its template only once it has room.',
  {
    setup: ({ s, log, button, el }) => {
      const lazy = el('div', '', {
        'data-title': 'Report',
        'data-lazy': '',
        'data-size': '0px',
      });
      const template = el('template') as HTMLTemplateElement;
      template.content.append(el('p', 'The heavy report'));
      lazy.append(template);
      s.lastElementChild!.replaceWith(lazy);
      button('Is it built?', () =>
        log(`paragraphs: ${lazy.querySelectorAll('p').length}`),
      );
      button('Open the pane', async () => {
        s.setSizes(['50%', '50%']);
        await new Promise((done) => setTimeout(done, 100));
        log(`paragraphs: ${lazy.querySelectorAll('p').length}`);
      });
    },
    code: "const lazy = el('div', '', { 'data-title': 'Report', 'data-lazy': '', 'data-size': '0px' });\nconst template = el('template') as HTMLTemplateElement;\ntemplate.content.append(el('p', 'The heavy report'));\nlazy.append(template);\ns.lastElementChild!.replaceWith(lazy);\nbutton('Is it built?', () => log(`paragraphs: ${lazy.querySelectorAll('p').length}`));\nbutton('Open the pane', async () => { s.setSizes(['50%', '50%']); await new Promise((done) => setTimeout(done, 100)); log(`paragraphs: ${lazy.querySelectorAll('p').length}`); });",
  },
);
