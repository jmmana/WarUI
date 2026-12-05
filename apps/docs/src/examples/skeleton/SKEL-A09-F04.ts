import {
  action,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F04',
    title: 'Fault-tolerant prop handling',
    description:
      'Injects null dimensions, invalid line counts and unknown variant or animation names.',
    expectedBehavior:
      'The skeleton normalizes every input to a safe value with zero uncaught errors.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['variant', 'card']]);
      el.loading = true;
      const note = readout(doc, '');
      const show = async (errors: number) => {
        await el.updateComplete;
        note.textContent = `variant=${el.getVariant()} · lines=${el.getLineCount()} · aria-busy=${el.getAttribute('aria-busy')} · errors=${errors}`;
      };
      void show(0);
      target.append(
        stack(
          doc,
          el,
          note,
          action(doc, 'Inject Extreme/Invalid Props', () => {
            let errors = 0;
            const inject = [-2, 0, Number.NaN, null];
            for (const lines of inject) {
              try {
                Object.assign(el, {
                  lines,
                  variant: 'blob',
                  animation: 'spin',
                  width: null,
                  height: undefined,
                });
              } catch {
                errors++;
              }
            }
            void show(errors);
          }),
          action(doc, 'Reset', () => {
            Object.assign(el, {
              lines: 3,
              variant: 'card',
              animation: 'wave',
              width: undefined,
              height: undefined,
            });
            void show(0);
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['loading', true],
    ]),
);
