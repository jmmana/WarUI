import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F11',
    title: 'Keyboard shortcut hint',
    description:
      'shortcut shows in the tooltip, sets aria-keyshortcuts and triggers the button from anywhere; duplicates fire war-icon-button-shortcut-conflict.',
    expectedBehavior: 'Press the shortcut to activate the button.',
    controls: [
      choice('shortcut', 'Shortcut', 'Ctrl+K', ['Ctrl+K', 'Alt+S', 'Shift+/']),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Press the shortcut');
      const btn = iconButton(doc, 'Search', [
        ['icon', 'search'],
        ['shortcut', String(v.shortcut)],
      ]);
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = 'Triggered';
      });
      btn.addEventListener('war-icon-button-shortcut-conflict', () => {
        log.textContent = 'Shortcut conflict';
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Search'],
      ['icon', 'search'],
      ['shortcut', 'Ctrl+K'],
    ]),
);
