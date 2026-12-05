import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F06',
    title: 'Keyboard shortcut',
    description:
      'Binds a configurable global shortcut that triggers copy while ignoring typing fields, IME composition, and active text selection.',
    expectedBehavior:
      'Press the configured shortcut outside the input to copy. Focus the input and press the same shortcut: typing fields are safely ignored.',
    controls: [textControl('shortcut', 'Shortcut', 'Alt+Shift+C')],
    render(target, state) {
      const shortcut = String(state.shortcut).trim() || 'Alt+Shift+C';
      copyButton(target, 'Copy command', [
        ['value', 'pnpm --filter @warlockcode/warui test'],
        ['shortcut', shortcut],
        ['hint', shortcut],
      ]);
      const input = target.ownerDocument.createElement('input');
      input.type = 'text';
      input.placeholder = 'Type here — shortcut is ignored while typing';
      input.setAttribute(
        'style',
        'display:block;margin-block-start:0.75rem;inline-size:20rem;max-inline-size:100%',
      );
      target.append(input);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy command', [
      ['value', 'pnpm --filter @warlockcode/warui test'],
      ['shortcut', 'Alt+Shift+C'],
      ['hint', 'Alt+Shift+C'],
    ]),
);
