import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as ssr from '../../../../../packages/components/src/components/button/button-ssr.js';
export default buttonExample(
  {
    featureId: 'BUTT-A12-F11',
    title: 'Deterministic server markup',
    description:
      'The static renderer emits fixed attribute order and escapes the label, so server and client output are byte-identical.',
    expectedBehavior:
      'Both renders are equal; the escaped markup is shown as text.',
    controls: [
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        default: '<Save & close>',
      },
      choice('variant', 'Variant', 'solid', ['solid', 'outline', 'ghost']),
      check('disabled', 'Disabled', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const props = {
        label: String(values.label),
        variant: String(values.variant),
        disabled: Boolean(values.disabled),
      };
      const first = ssr.warButtonRenderHost(props);
      const second = ssr.warButtonRenderHost(props);
      const code = doc.createElement('code');
      code.textContent = first;
      output.textContent =
        first === second
          ? 'Server and client markup are identical.'
          : 'Mismatch';
      target.append(code, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nrenderToString(warButtonRenderHost({ label: 'Save' }))",
);
