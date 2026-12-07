import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F06',
    title: 'Shortcut hint and tooltip',
    description:
      'shortcut shows a hint, sets aria-keyshortcuts and a title; tooltip overrides the title text.',
    expectedBehavior: 'Hover to see the hint with the shortcut.',
    controls: [
      choice('shortcut', 'Shortcut', 'Ctrl+B', ['Ctrl+B', 'Ctrl+Shift+F']),
    ],
    render(target, { shortcut: value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [
        ['label', 'Bold'],
        ['tooltip', 'Toggle bold'],
        ['shortcut', String(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['label', 'Bold'],
      ['tooltip', 'Toggle bold'],
      ['shortcut', 'Ctrl+B'],
    ]),
);
