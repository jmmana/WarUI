import {
  action,
  check,
  choice,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A08-F08',
    title: 'Strict CSP verification',
    description:
      'Counts securitypolicyviolation events while the skeleton changes loading state and animation.',
    expectedBehavior:
      'The skeleton renders with constructable stylesheets and no eval, so the violation count stays 0.',
    controls: [
      check('loading', 'Loading', true),
      choice('animation', 'animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      let violations = 0;
      const note = readout(doc, '');
      const show = () => {
        note.textContent = `CSP violations: ${violations}`;
      };
      doc.addEventListener('securitypolicyviolation', () => {
        violations += 1;
        show();
      });
      const el = skeleton(
        doc,
        [['animation', String(values.animation)]],
        profile(doc),
      );
      el.loading = values.loading === true;
      show();
      target.append(
        stack(
          doc,
          el,
          note,
          action(doc, 'Toggle Loading', () => {
            el.loading = !el.loading;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['animation', 'wave'],
      ['loading', true],
    ]),
);
