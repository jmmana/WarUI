import {
  check,
  choice,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F05',
    title: 'Deterministic testing hooks',
    description:
      'Host data-war-* attributes update synchronously; WarUITestMode halts animations at 0ms.',
    expectedBehavior:
      'data-war-* attributes follow the controls at once and animations stop under WarUITestMode.',
    controls: [
      check('loading', 'loading', true),
      choice('variant', 'variant', 'card', [
        'text',
        'rect',
        'circle',
        'card',
        'list-item',
      ]),
      choice('animation', 'animation', 'wave', ['wave', 'pulse', 'none']),
      check('testMode', 'WarUITestMode'),
    ],
    async render(target, values) {
      const { WarUITestMode } = await import('@warlockcode/warui');
      WarUITestMode.instantTransitions = values.testMode === true;
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['density', 'compact']]);
      el.loading = values.loading === true;
      el.variant = String(values.variant);
      el.animation = String(values.animation);
      el.requestUpdate();
      const inspector = readout(doc, '');
      inspector.style.whiteSpace = 'pre';
      const names = ['loading', 'variant', 'animation', 'density', 'test-mode'];
      inspector.textContent = names
        .map(
          (name) =>
            `data-war-${name}="${el.getAttribute(`data-war-${name}`) ?? ''}"`,
        )
        .join('\n');
      target.append(stack(doc, el, inspector));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['density', 'compact'],
      ['loading', true],
    ]),
);
