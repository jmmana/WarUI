import {
  action,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F09',
    title: 'Composed layout',
    description:
      'The placeholder slot holds custom shapes shown while loading.',
    expectedBehavior:
      'Custom shapes show while loading; the profile appears when loading ends.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['loading', true]], profile(doc));
      const shape = (css: string) => {
        const part = doc.createElement('div');
        part.slot = 'placeholder';
        part.style.cssText = css;
        return part;
      };
      el.append(
        shape('inline-size:3rem;block-size:3rem;border-radius:50%'),
        shape('inline-size:60%;block-size:1rem;margin-block-start:0.5rem'),
        shape('block-size:0.75rem;margin-block-start:0.5rem'),
        shape('inline-size:40%;block-size:0.75rem;margin-block-start:0.5rem'),
      );
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Toggle Loading', () => el.setLoading(!el.isLoading())),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
