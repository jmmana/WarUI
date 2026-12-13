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
    featureId: 'BUTT-A12-F16',
    title: 'Progressive-enhancement fallback',
    description:
      'Without JavaScript the same props render a native button or link inside noscript.',
    expectedBehavior:
      'The fallback markup mirrors disabled, loading and href state with native elements.',
    controls: [
      { name: 'href', label: 'Href', type: 'text', default: '' },
      check('loading', 'Loading', false),
      check('disabled', 'Disabled', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const props = {
        label: 'Continue',
        href: String(values.href || '') || undefined,
        loading: Boolean(values.loading),
        disabled: Boolean(values.disabled),
      };
      const code = doc.createElement('code');
      code.textContent = ssr.warButtonRenderProgressive(
        props,
        ssr.warButtonIdFactory('pe'),
      );
      output.textContent = ssr.warButtonRenderFallback(props);
      target.append(code, doc.createElement('br'), output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nwarButtonRenderProgressive({ label: 'Continue' })",
);
