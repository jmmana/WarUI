import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F09',
    title: 'Table row and column dividers',
    description:
      'Draws row and column lines for simple tables and definition lists; the style is data.',
    expectedBehavior:
      'Decorative lines (role none) separate the rows; the style control changes the line style.',
    controls: [
      choice('style', 'Line style', 'solid', ['solid', 'dashed', 'dotted']),
    ],
    render(target, { style }) {
      const doc = target.ownerDocument;
      const row = (term: string, detail: string) => {
        const line = host(
          doc,
          'div',
          {},
          host(doc, 'dt', {}, text(doc, term)),
          divider(doc, '', [
            ['for', 'table'],
            ['orientation', 'vertical'],
            ['line-style', String(style)],
          ]),
          host(doc, 'dd', {}, text(doc, detail)),
        );
        line.style.display = 'flex';
        line.style.alignItems = 'center';
        line.style.gap = 'var(--war-space-sm)';
        return line;
      };
      const rule = () =>
        divider(doc, '', [
          ['for', 'table'],
          ['line-style', String(style)],
        ]);
      target.append(
        host(
          doc,
          'dl',
          {},
          row('Name', 'WarUI'),
          rule(),
          row('Licence', 'Apache-2.0'),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [['for', 'table'], ['line-style', 'dashed']]),
);
