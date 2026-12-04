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
    featureId: 'SKEL-A01-F12',
    title: 'Repeated refresh cycles',
    description:
      'Each refresh shows the placeholders and then reveals the content again.',
    expectedBehavior:
      'Every cycle ends with the content visible, no leftover placeholders and a correct counter.',
    controls: [check('verbose', 'Verbose log', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['min-duration', '100']], profile(doc));
      const counter = readout(doc, 'cycle: 0');
      let cycle = 0;
      target.append(
        stack(
          doc,
          el,
          counter,
          action(doc, 'Refresh Page', async () => {
            counter.textContent = `cycle: ${++cycle}`;
            el.setLoading(true);
            await wait(250);
            el.setLoading(false);
          }),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
