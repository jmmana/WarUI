import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F12',
  'Split view for documentation',
  'A table of contents beside the article scrolls the article.',
  {
    setup: ({ s, log, button, el }) => {
      const toc = el('nav', '', {
        'aria-label': 'Contents',
        'data-title': 'Contents',
        'data-size': '30%',
      });
      const article = el('article', '', { 'data-title': 'Article' });
      for (const name of ['Install', 'Configure', 'Deploy']) {
        const heading = el('h4', name);
        article.append(
          heading,
          el('p', `How to ${name.toLowerCase()}. `.repeat(30)),
        );
        const link = el('button', name, {
          type: 'button',
          style: 'display:block',
        });
        link.addEventListener('click', () => {
          heading.scrollIntoView({ block: 'nearest' });
          log(`showing ${name}`);
        });
        toc.append(link);
      }
      s.replaceChildren(toc, article);
      button('Go to Deploy', () =>
        (toc.lastElementChild as HTMLElement).click(),
      );
    },
    code: "const toc = el('nav', '', { 'aria-label': 'Contents', 'data-title': 'Contents', 'data-size': '30%' });\nconst article = el('article', '', { 'data-title': 'Article' });\nfor (const name of ['Install', 'Configure', 'Deploy']) {\n  const heading = el('h4', name);\n  article.append(heading, el('p', `How to ${name.toLowerCase()}. `.repeat(30)));\n  const link = el('button', name, { type: 'button', style: 'display:block' });\n  link.addEventListener('click', () => { heading.scrollIntoView({ block: 'nearest' }); log(`showing ${name}`); });\n  toc.append(link);\n}\ns.replaceChildren(toc, article);\nbutton('Go to Deploy', () => (toc.lastElementChild as HTMLElement).click());",
  },
);
