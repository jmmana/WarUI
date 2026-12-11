import {
  warButtonApplyProps,
  warButtonStableCallback,
} from '@warlockcode/warui/components/button/button-performance.js';
import {
  button,
  buttonExample,
  buttonSource,
  check,
} from '../../lib/button-example.js';
export default buttonExample(
  {
    featureId: 'BUTT-A11-F07',
    title: 'Stable callbacks and Lit update bailouts',
    description:
      'Lit skips updates for unchanged properties. A stable callback reads the latest committed closure; new objects and functions remain changes.',
    expectedBehavior:
      'Typing updates the callback closure without changing its identity. Activate any button to read the current text. Disable memoisation to request debug updates.',
    controls: [check('memo', 'Memoise', true)],
    render(target, { memo }) {
      const doc = target.ownerDocument;
      const label = doc.createElement('label');
      label.textContent = 'Message ';
      const input = doc.createElement('input');
      label.append(input);
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'off');
      const stable = warButtonStableCallback(() => {
        output.textContent = input.value;
      });
      const buttons = Array.from({ length: 20 }, (_, index) => {
        const el = button(doc, `Action ${index + 1}`);
        el.addEventListener('war-click', stable.callback);
        return el;
      });
      input.addEventListener('input', () => {
        const value = input.value;
        stable.update(() => {
          output.textContent = value;
        });
        for (const el of buttons)
          warButtonApplyProps(
            el as unknown as { requestUpdate(): void },
            {},
            Boolean(memo),
          );
      });
      target.append(label, ...buttons, output);
    },
  },
  (frame) => buttonSource(frame, 'Action'),
);
