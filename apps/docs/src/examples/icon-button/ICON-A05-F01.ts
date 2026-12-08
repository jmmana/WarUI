import {
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

type Describe = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default iconButtonExample(
  {
    featureId: 'ICON-A05-F01',
    title: 'Role and accessible name',
    description:
      'The name comes from label; description, tooltip and the pressed state feed a linked description (aria-describedby).',
    expectedBehavior:
      'A screen reader says the name, then the state and description.',
    controls: [
      {
        name: 'description',
        label: 'Description',
        type: 'text',
        default: 'Keeps the item on top',
      },
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ['description', String(v.description)],
      ]) as Describe;
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = btn.describe();
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
      ['description', 'Keeps the item on top'],
    ]),
);
