import {
  choice,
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
    featureId: 'ICON-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'verbosity brief speaks results only, verbose also speaks state changes, off is silent; a burst of changes is merged into one polite message.',
    expectedBehavior: 'Toggle and load quickly: one message is spoken.',
    controls: [
      choice('verbosity', 'Verbosity', 'verbose', ['off', 'brief', 'verbose']),
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ['verbosity', String(v.verbosity)],
      ]) as Describe;
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
      ['verbosity', 'verbose'],
    ]),
);
