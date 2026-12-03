import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

const tones = ['primary', 'neutral', 'success', 'warning', 'danger', 'info'];
const appearances = ['filled', 'outlined', 'soft'];
const sizes = ['sm', 'md', 'lg'];

export default buttonExample(
  {
    featureId: 'found-f1',
    title: 'Shared visual vocabulary',
    description:
      'Components share four names: tone (semantic colour), appearance (filled, outlined or soft), size (xs to xl) and shape (circle, rounded, square or pill). variant stays the structural type of each component, and status is reserved for Avatar presence.',
    expectedBehavior:
      'Changing tone, appearance or size restyles the button through the --war-color-* tokens. Invalid values fall back to the defaults without errors.',
    api: [
      {
        kind: 'attribute',
        name: 'tone',
        type: 'primary | neutral | success | warning | danger | info',
        description: 'Semantic colour role.',
      },
      {
        kind: 'attribute',
        name: 'appearance',
        type: 'filled | outlined | soft',
        description: 'Fill treatment. Soft uses the <tone>-container tokens.',
      },
      {
        kind: 'attribute',
        name: 'size',
        type: 'xs | sm | md | lg | xl',
        description: 'Shared size scale. Button supports sm | md | lg.',
      },
      {
        kind: 'type',
        name: 'WarShape',
        type: 'circle | rounded | square | pill',
        description: 'Corner treatment shared by Avatar, Badge and Chip.',
      },
      {
        kind: 'function',
        name: 'enumOr(value, allowed, fallback)',
        description: 'Returns value when allowed, otherwise the fallback.',
      },
      {
        kind: 'function',
        name: 'clamp(n, min, max, fallback?)',
        description: 'Clamps a finite number; invalid input uses the fallback.',
      },
      {
        kind: 'function',
        name: 'toneStyles(prefix)',
        description:
          'CSS mapping :host([tone]) to --war-<prefix>-fill, -text and -stroke.',
      },
    ],
    controls: [
      choice('tone', 'Tone', 'primary', tones),
      choice('appearance', 'Appearance', 'filled', appearances),
      choice('size', 'Size', 'md', sizes),
    ],
    render(target, { tone, appearance, size }) {
      const doc = target.ownerDocument;
      target.append(
        button(doc, 'Save changes', [
          ['tone', String(tone)],
          ['appearance', String(appearance)],
          ['size', String(size)],
        ]),
      );
    },
  },
  (frame) =>
    buttonSource(frame, 'Save changes', [
      ['tone', 'success'],
      ['appearance', 'soft'],
      ['size', 'md'],
    ]),
);
