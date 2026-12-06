import {
  apply,
  check,
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F03',
    title: 'Optional arrow-key roving focus helper for toolbars',
    description:
      'Opt-in rovingFocus="true" manages a single Tab stop and lets arrow keys, Home, and End navigate focusable items while skipping disabled controls.',
    expectedBehavior:
      'When rovingFocus="true", arrow keys move focus across items and Home/End jump to ends.',
    controls: [
      check('roving-focus', 'Roving focus', true),
      choice('axis', 'Direction', 'row', ['row', 'column']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['variant', 'toolbar'],
          ['gap', 'sm'],
        ],
        0,
      );
      for (const label of ['Cut', 'Copy', 'Paste', 'Share']) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        if (label === 'Paste') btn.disabled = true;
        element.append(btn);
      }
      apply(element, values, ['roving-focus', 'axis']);
      const log = readout(doc, 'Focus an action and press Arrow / Home / End.');
      element.addEventListener('keydown', (e) => {
        queueMicrotask(() => {
          log.textContent = `${e.key} → ${doc.activeElement?.textContent ?? ''}`;
        });
      });
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element, log));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['roving-focus', true],
    ]),
);
