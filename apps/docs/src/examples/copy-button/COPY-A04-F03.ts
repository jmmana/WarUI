import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F03',
    title: 'Masking sensitive values',
    description:
      'Hides sensitive values in previews and event logs while still copying the real secret text to the clipboard.',
    expectedBehavior:
      'Toggle Mask on/off and click Copy: when masked, both the tooltip preview and logged event payload stay redacted while the real key is copied.',
    controls: [
      toggle('mask', 'Mask secret', true),
      textControl('maskPattern', 'Custom mask (optional)', '••••••••'),
    ],
    render(target, state) {
      const attrs: [string, string | true][] = [
        ['value', 'sk_live_warui_9f8a7b6c5d4e3f2a'],
        ['preview-length', '32'],
      ];
      if (state.mask) {
        const pattern = String(state.maskPattern).trim();
        attrs.push(['mask', pattern ? pattern : true]);
      }
      const el = copyButton(target, 'Copy secret key', attrs);
      const log = target.ownerDocument.createElement('pre');
      log.textContent = 'Click Copy to inspect war-copy-success detail.';
      el.addEventListener('war-copy-success', (event) => {
        const detail = (
          event as CustomEvent<{ text: string; masked?: boolean }>
        ).detail;
        log.textContent = JSON.stringify(
          { text: detail.text, masked: detail.masked },
          null,
          2,
        );
      });
      target.append(log);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy secret key', [
      ['value', 'sk_live_warui_9f8a7b6c5d4e3f2a'],
      ['mask', true],
      ['preview-length', '32'],
    ]),
);
