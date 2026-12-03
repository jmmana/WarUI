import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F08',
    title: 'Custom icons and slots',
    description:
      'Replace the default, success and error icons through the start, success and error slots.',
    expectedBehavior:
      'Click: the custom success icon shows. Turn custom icons off to see the built-in ones.',
    controls: [toggle('custom', 'Custom icons', true)],
    render(target, state) {
      const button = copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
      ]);
      if (!state.custom) return;
      for (const [slot, glyph] of [
        ['start', '\u2398'],
        ['success', '\u2605'],
        ['error', '\u2717'],
      ] as const) {
        const icon = button.ownerDocument.createElement('span');
        icon.slot = slot;
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = glyph;
        button.append(icon);
      }
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy code<span slot="start">&#9112;</span><span slot="success">&#9733;</span><span slot="error">&#10007;</span>',
      [['value', 'WARUI-2026-LAUNCH']],
    ),
);
