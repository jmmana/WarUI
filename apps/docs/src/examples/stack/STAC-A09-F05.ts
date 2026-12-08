import {
  apply,
  check,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F05',
    title: 'Deterministic testing hooks',
    description:
      'State is reflected on the host as attributes and the test mode silences warnings and transitions.',
    expectedBehavior:
      'The inspector shows the host attributes right after each change.',
    controls: [
      choice('axis', 'axis', 'column', ['column', 'row']),
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
      check('wrap', 'wrap', false),
      check('divider', 'divider', false),
      check('test-mode', 'WarUITestMode', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 3);
      apply(el, values, ['axis', 'gap', 'wrap', 'divider']);
      const out = readout(doc);
      target.append(el, out);
      void import('@warlockcode/warui').then(({ WarUITestMode }) => {
        WarUITestMode.silentWarnings = values['test-mode'] === true;
        WarUITestMode.instantTransitions = values['test-mode'] === true;
        const attrs = Array.from(el.attributes)
          .map((a) => `${a.name}="${a.value}"`)
          .join(' ');
        out.textContent = `<war-stack ${attrs}> silentWarnings=${WarUITestMode.silentWarnings}`;
      });
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['gap', 'md'],
    ]),
);
