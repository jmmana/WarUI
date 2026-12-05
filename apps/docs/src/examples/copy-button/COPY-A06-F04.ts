import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F04',
    title: 'Density and size scales',
    description:
      'density (compact, comfortable, spacious) controls spacing independently of size (xs..xl) and inherits from data-war-density regions while preserving accessible coarse-pointer touch targets.',
    expectedBehavior:
      'Switch density and size independently: padding/gap change with density while typography scales with size.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    api: [
      {
        kind: 'attribute',
        name: 'density',
        type: 'compact | comfortable | spacious',
        description:
          'Spacing scale; inherited from nearest data-war-density or WarUIConfig when unset.',
      },
      {
        kind: 'attribute',
        name: 'size',
        type: 'xs | sm | md | lg | xl',
        description: 'Font and control size scale, independent of density.',
      },
    ],
    render(target, state) {
      copyButton(target, 'Copy command', [
        ['value', 'pnpm test'],
        ['density', String(state.density)],
        ['size', String(state.size)],
        ['hint', 'Cmd+C'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy command', [
      ['value', 'pnpm test'],
      ['density', 'compact'],
      ['size', 'sm'],
    ]),
);
