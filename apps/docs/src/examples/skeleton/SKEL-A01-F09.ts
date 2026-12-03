import {
  action,
  check,
  choice,
  eventLog,
  num,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
  wait,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A01-F09',
    title: 'Error and retry',
    description:
      'Loading ends on success and on failure, and can start again on retry.',
    expectedBehavior:
      'Both outcomes leave the skeleton state without errors; Retry shows placeholders again.',
    controls: [check('verbose', 'Verbose log', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, []);
      const show = (text: string) => {
        el.replaceChildren(
          Object.assign(doc.createElement('p'), { textContent: text }),
        );
      };
      const run = async (ok: boolean) => {
        el.setLoading(true);
        await wait(300);
        show(ok ? 'Loaded profile.' : 'Could not load the profile.');
        el.setLoading(false);
      };
      show('Nothing loaded yet.');
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Simulate Success', () => run(true)),
          action(doc, 'Simulate Error', () => run(false)),
          action(doc, 'Retry Load', () => run(true)),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
