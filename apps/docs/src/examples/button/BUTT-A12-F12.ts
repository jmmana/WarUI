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
    featureId: 'BUTT-A12-F12',
    title: 'Hydration-safe id generation',
    description:
      'Ids come from a counter seeded per request, so server and client sequences match.',
    expectedBehavior:
      'Server and client id lists are identical regardless of how many buttons render.',
    controls: [
      { name: 'count', label: 'Buttons', type: 'number', default: 3 },
      { name: 'scope', label: 'Scope', type: 'text', default: 'app' },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const scope = String(values.scope || 'app');
      const count = Math.max(1, Math.min(20, Number(values.count) || 1));
      const make = () => {
        const next = ssr.warButtonIdFactory(scope);
        return Array.from({ length: count }, () => next());
      };
      const server = make();
      const client = make();
      output.textContent = `server=${server.join(',')} client=${client.join(',')} match=${server.join() === client.join()}`;
      target.append(output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nconst nextId = warButtonIdFactory('app'); // one per request",
);
