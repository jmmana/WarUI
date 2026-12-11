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
    featureId: 'BUTT-A12-F14',
    title: 'Streaming SSR with placeholders',
    description:
      'Pending buttons stream a loading placeholder first and are replaced as their data resolves.',
    expectedBehavior:
      'Placeholders are listed first, then replacements in resolution order.',
    controls: [
      {
        name: 'latency',
        label: 'Slow button latency (ms)',
        type: 'number',
        default: 200,
      },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const log = doc.createElement('ol');
      const latency = Math.max(0, Math.min(2000, Number(values.latency) || 0));
      const pending = [
        Promise.resolve({ label: 'Fast' }),
        new Promise<{ label: string }>((resolve) =>
          setTimeout(() => resolve({ label: 'Slow' }), latency),
        ),
      ];
      void (async () => {
        for await (const chunk of ssr.warButtonStream(pending))
          log.append(
            Object.assign(doc.createElement('li'), {
              textContent: `${chunk.resolved ? 'replace' : 'placeholder'}: ${chunk.html}`,
            }),
          );
        output.textContent = 'Stream complete.';
      })();
      target.append(log, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    '\nfor await (const chunk of warButtonStream(pending)) response.write(chunk.html);',
);
