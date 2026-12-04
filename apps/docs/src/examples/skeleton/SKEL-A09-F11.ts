import {
  action,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F11',
    title: 'Rapid loading toggle stress test',
    description: 'Flips loading 50 times back to back and checks the invariants.',
    expectedBehavior:
      'Every toggle resolves with zero errors and exact loading, data-war-loading and aria-busy parity.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['announce-complete', true]], profile(doc));
      el.loading = true;
      const result = readout(doc, 'Invariant Result: not run');
      result.setAttribute('role', 'status');
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Run 50 Rapid Toggles', async () => {
            let errors = 0;
            for (let i = 0; i < 50; i++) {
              try {
                el.loading = i % 2 === 1;
                if (el.getAttribute('data-war-loading') !== String(el.loading))
                  errors++;
              } catch {
                errors++;
              }
            }
            el.loading = false;
            await el.updateComplete;
            const parity =
              el.getAttribute('data-war-loading') === 'false' &&
              el.getAttribute('aria-busy') === 'false';
            result.textContent = `Invariant Result: ${errors === 0 && parity ? 'pass' : 'fail'} · errors=${errors} · loading=${String(el.loading)} · aria-busy=${el.getAttribute('aria-busy')}`;
          }),
          result,
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '<article>Content</article>', [
      ['announce-complete', true],
      ['loading', true],
    ]),
);
