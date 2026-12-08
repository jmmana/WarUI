import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F05',
    title: 'Exposed parts',
    description: 'Style parts such as list, page and current with ::part().',
    expectedBehavior: 'The chosen part changes.',
    controls: [
      choice('part', 'Part', 'list', ['list', 'page', 'current']),
      choice('style', 'Style', 'outline', ['outline', 'underline']),
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['numbered', true],
      ]);
      pager.classList.add('dp-parts');
      const css = target.ownerDocument.createElement('style');
      const rule =
        values.style === 'outline'
          ? 'outline: 2px dashed currentColor'
          : 'text-decoration: underline';
      css.textContent = `.dp-parts::part(${String(values.part)}) { ${rule}; }`;
      target.append(css);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
    ]),
);
