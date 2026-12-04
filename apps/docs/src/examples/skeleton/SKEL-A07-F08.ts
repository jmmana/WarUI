import {
  check,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

const SCRIPTS: readonly [string, string][] = [
  ['en', 'Hello world'],
  ['ar', 'مرحبا بالعالم'],
  ['ja', 'こんにちは世界'],
  ['ru', 'Привет, мир'],
];

export default skeletonExample(
  {
    featureId: 'SKEL-A07-F08',
    title: 'Multi-script fallback font stack',
    description:
      'The skeleton content inherits a system font stack that covers Latin, Arabic, Japanese and Cyrillic without web fonts.',
    expectedBehavior:
      'Text renders cleanly across scripts without missing-glyph boxes; --war-skel-font-family overrides the stack.',
    controls: [check('loading', 'Loading', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const list = doc.createElement('div');
      for (const [lang, text] of SCRIPTS) {
        const line = doc.createElement('p');
        line.lang = lang;
        line.style.margin = '0';
        line.textContent = text;
        list.append(line);
      }
      const el = skeleton(doc, [['lines', '4']], list);
      el.loading = values.loading === true;
      target.append(stack(doc, el));
    },
  },
  (frame) => skeletonSource(frame, '', [['lines', '4']]),
);
