import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F10',
  'Locale-aware sorting and labels',
  'sortLabels orders pane names by the rules of the locale, and movePane applies it.',
  {
    setup: ({ s, log, button, el }) => {
      const names = ['Zebra', 'Ärger', 'Apple'];
      s.replaceChildren(
        ...names.map((name) => el('div', name, { 'data-title': name })),
      );
      for (const locale of ['de', 'sv'])
        button(locale, () => {
          s.locale = locale;
          const sorted = s.sortLabels(names);
          sorted.forEach((name, to) =>
            s.movePane(s.getState().order.indexOf(names.indexOf(name)), to),
          );
          log(sorted.join(', '));
        });
    },
    code: "const names = ['Zebra', 'Ärger', 'Apple'];\ns.replaceChildren(...names.map((name) => el('div', name, { 'data-title': name })));\nfor (const locale of ['de', 'sv']) button(locale, () => { s.locale = locale; const sorted = s.sortLabels(names); sorted.forEach((name, to) => s.movePane(s.getState().order.indexOf(names.indexOf(name)), to)); log(sorted.join(', ')); });",
  },
);
