import {
  action,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F07',
    title: 'Article skeleton',
    description:
      'A hero block, headline and paragraph lines mirror an article.',
    expectedBehavior:
      'The article placeholder shows while loading and the full article appears when loaded.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const hero = skeleton(doc, [
        ['variant', 'rect'],
        ['aspect-ratio', '16/9'],
      ]);
      const title = skeleton(doc, [
        ['variant', 'text'],
        ['lines', '1'],
        ['width', '60%'],
      ]);
      const body = skeleton(doc, [
        ['variant', 'text'],
        ['lines', '4'],
        ['last-line-width', '40%'],
      ]);
      hero.append('Hero image');
      title.append('Headline');
      body.append('Article body text.');
      const parts = [hero, title, body];
      for (const part of parts) part.loading = true;
      target.append(
        stack(
          doc,
          ...parts,
          action(doc, 'Toggle Article Loaded', () => {
            const loading = !hero.loading;
            for (const part of parts) part.loading = loading;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'rect'],
      ['aspect-ratio', '16/9'],
      ['loading', true],
    ]),
);
