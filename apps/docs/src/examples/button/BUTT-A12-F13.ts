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
    featureId: 'BUTT-A12-F13',
    title: 'React Server Components compatibility',
    description:
      'A source scan finds browser globals; client modules receive a use-client boundary.',
    expectedBehavior:
      'The scan lists the globals found in the sample module and the boundary directive is added once.',
    controls: [check('globals', 'Module touches window', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const module = values.globals
        ? 'export const w = window.innerWidth;'
        : 'export const label = "Save";';
      const found = ssr.warButtonUsesBrowserGlobals(module);
      const wrapped = ssr.warButtonClientBoundary(module);
      output.textContent = `Browser globals: ${found.join(', ') || 'none'}. First line: ${wrapped.split('\n')[0]}`;
      target.append(output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\n'use client'; // required only for modules that attach behaviour",
);
