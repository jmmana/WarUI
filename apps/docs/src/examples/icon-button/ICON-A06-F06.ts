import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A06-F06',
    title: 'State attributes for styling',
    description:
      'The button mirrors hovered, selected, focused, disabled, loading and empty to :state() and data-state.',
    expectedBehavior: 'The matching styles apply.',
    controls: [
      check('toggle', 'Selected', true),
      check('disabled', 'Disabled'),
      check('loading', 'Loading'),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ['active', Boolean(v.toggle)],
        ['disabled', Boolean(v.disabled)],
        ['loading', Boolean(v.loading)],
      ]);
      const log = readout(doc, '');
      const show = (): void => {
        log.textContent = `data-state: ${btn.getAttribute('data-state') ?? '(none)'}`;
      };
      btn.addEventListener('pointerenter', () => queueMicrotask(show));
      btn.addEventListener('pointerleave', () => queueMicrotask(show));
      setTimeout(show, 50);
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
