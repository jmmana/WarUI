import {
  check,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A07-F08',
    title: 'Multi-script fallback font stack',
    description:
      '--war-stac-font-family defaults to a system font stack for Latin, Arabic, Hebrew, CJK, Cyrillic and Indic scripts; no web font is downloaded.',
    expectedBehavior:
      'All scripts render with native system fonts and no missing-glyph boxes; the override swaps the stack.',
    controls: [check('override', 'Custom font override')],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 4, [
        'English: Hello world',
        'العربية: مرحبا بالعالم',
        '日本語：こんにちは世界',
        'Русский: Привет, мир',
      ]);
      if (values.override === true)
        element.style.setProperty('--war-stac-font-family', 'Georgia, serif');
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'sm']]),
);
