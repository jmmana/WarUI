import {
  motionExample,
  motionSources,
  motionStyle,
  tag,
} from '../../lib/motion-example.js';

export default motionExample({
  featureId: 'MOTION-F6',
  title: 'Page enter and shimmer utilities',
  description:
    'CSS classes driven by the motion tokens: war-page-enter, war-emphasis-enter, war-shimmer, war-skeleton and war-pulse.',
  expectedBehavior:
    'The page block rises in once and the placeholders shimmer. With reduced motion everything is still.',
  controls: [],
  render(target, { reduce }) {
    const doc = target.ownerDocument;
    const still = reduce ? 'animation:none;' : '';
    const block = tag(doc, 'div', {
      class: 'war-page-enter',
      style: `${still}display:grid;gap:0.5rem;width:16rem`,
    });
    block.append(
      tag(
        doc,
        'strong',
        { class: 'war-emphasis-enter', style: still },
        'New finding',
      ),
      ...['100%', '80%', '60%'].map((width) =>
        tag(doc, 'span', {
          class: 'war-skeleton',
          'aria-hidden': 'true',
          style: `${still}width:${width}`,
        }),
      ),
    );
    target.append(motionStyle(doc), block);
  },
  sources: motionSources(
    `import '@warlockcode/warui-themes/motion.css';

<main className="war-page-enter">
  <span className="war-skeleton" aria-hidden="true" />
</main>`,
    `import '@warlockcode/warui-themes/motion.css';

<main class="war-page-enter">
  <span class="war-skeleton" aria-hidden="true"></span>
</main>`,
  ),
});
