import {
  cardGroupExample,
  demoCards,
  number,
  check,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A10-F10',
  title: 'Responsive card grid with virtualisation',
  expectedBehavior:
    'Cards fill the chosen columns, breakpoints change the columns with the width, and a virtual grid renders whole rows with overscan.',
  controls: [
    number('columns', 'Columns', 3, 1, 12),
    number('overscan', 'Overscan rows', 1, 0, 10),
    check('virtual', 'Virtualise', false),
  ],
  cards: demoCards('card', 12),
  apply(group, values) {
    group.columns = Number(values['columns']);
    group.overscan = Number(values['overscan']);
    group.columnBreakpoints = [
      { minWidth: 640, columns: Number(values['columns']) },
    ];
    group.virtual = values['virtual'] === true;
    if (group.virtual) {
      group.items = Array.from({ length: 200 }, (_, index) => index + 1);
      group.renderItem = (item) => `Card ${String(item)}`;
    }
  },
});
