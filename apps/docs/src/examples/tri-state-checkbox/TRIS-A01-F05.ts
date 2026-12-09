import { triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F05',
    title: 'State event details',
    description:
      'Activate the checkbox to inspect both event payloads and the activation source.',
    expectedBehavior:
      'Activate the checkbox to inspect both event payloads and the activation source.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'war-input, war-change',
        description:
          'Activate the checkbox to inspect both event payloads and the activation source.',
      },
    ],
  },
  (control, target) => {
    const log = target.ownerDocument.createElement('pre');
    target.append(log);
    for (const name of ['war-input', 'war-change'])
      control.addEventListener(name, (event) => {
        log.textContent +=
          name +
          ' ' +
          JSON.stringify((event as CustomEvent<unknown>).detail) +
          '\n';
      });
  },
);
