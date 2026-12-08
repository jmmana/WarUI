import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F01',
    title: 'Right-to-left mirroring',
    description:
      'Setting dir="rtl" or dir="auto" mirrors the copy icon, tooltip placement and logical layout automatically, and inherits direction from ancestor elements.',
    expectedBehavior:
      'Switch between ltr, rtl and auto to see the copy icon, label alignment and tooltip mirror.',
    controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
    render(target, { dir }) {
      const direction = String(dir);
      copyButton(
        target,
        direction === 'ltr' ? 'Copy code' : 'نسخ الرمز',
        [
          ['value', 'WARUI-2026-RTL'],
          ['dir', direction],
          ['tooltip-placement', 'end'],
        ],
      );
    },
  },
  (frame) =>
    copyButtonSource(frame, 'نسخ الرمز', [
      ['value', 'WARUI-2026-RTL'],
      ['dir', 'rtl'],
      ['tooltip-placement', 'end'],
    ]),
);
