import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as bundle from '../../../../../packages/components/src/components/button/button-bundle.js';
export default buttonExample(
  {
    featureId: 'BUTT-A11-F14',
    title: 'Compositor-only animations',
    description:
      'The button stylesheet is linted: it may transition only transform and opacity and never sets will-change permanently.',
    expectedBehavior:
      'The lint report for the real stylesheet is empty. Adding a box-shadow transition to the sample stylesheet makes the report name it.',
    controls: [
      check('bad', 'Lint a stylesheet that transitions box-shadow', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const sample = values.bad
        ? '.b { transition: transform 120ms, box-shadow 120ms; }'
        : '.b { transition: transform 120ms ease, opacity 120ms ease; }';
      const found = bundle.warButtonNonCompositorTransitions(sample);
      const willChange = bundle.warButtonPermanentWillChange(sample);
      output.textContent = `Non-compositor transitions: ${found.join(', ') || 'none'}. Permanent will-change: ${willChange ? 'yes' : 'no'}.`;
      const el = button(doc, 'Hover me');
      target.append(el, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    '\n/* transition: transform var(--war-button-transition-duration), opacity ...; */',
);
