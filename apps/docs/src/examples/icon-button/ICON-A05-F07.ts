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
    featureId: 'ICON-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Long press has Alt+Enter and secondary actions have Shift+F10, so nothing needs a precise pointer.',
    expectedBehavior:
      'Use the keyboard shortcuts instead of pressing and holding.',
    controls: [
      {
        name: 'long-press',
        label: 'Long press (ms)',
        type: 'number',
        default: 600,
        min: 200,
        max: 2000,
      },
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['secondary', true],
        ['long-press', String(v['long-press'])],
      ]) as Describe;
      for (const name of ['longpress', 'secondary'])
        btn.addEventListener(`war-icon-button-${name}`, (e) => {
          log.textContent = `${name}: ${JSON.stringify((e as CustomEvent).detail)}`;
        });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['secondary', true],
      ['long-press', '600'],
    ]),
);
