import {
  buttonGroup,
  buttonGroupExample,
  buttonGroupSource,
  logEvents,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F03',
    title: 'Pagination-style group',
    description:
      'Compact paging controls with previous, next, numbered pages and ellipsis for large page counts.',
    expectedBehavior:
      'Previous and Next disable at the ends; clicking a page emits war-button-group-page-change and updates aria-current.',
    controls: [
      {
        name: 'totalPages',
        label: 'Total pages',
        type: 'number',
        default: 12,
        min: 1,
        max: 50,
      },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const total = Number(values.totalPages ?? 12);
      const group = buttonGroup(doc, '', [
        ['label', 'Pages'],
        ['pattern', 'pager'],
        ['page', '1'],
        ['total-pages', String(total)],
      ]);
      logEvents(doc, target, group, ['war-button-group-page-change']);
    },
  },
  (frame) =>
    buttonGroupSource(frame, '', [
      ['label', 'Pages'],
      ['pattern', 'pager'],
      ['page', '1'],
      ['total-pages', '12'],
    ]),
);
