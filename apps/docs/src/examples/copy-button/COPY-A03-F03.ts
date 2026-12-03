import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F03',
    title: 'Variants and sizes',
    description:
      'Filled, outlined and ghost variants in five sizes, driven by theme tokens.',
    expectedBehavior:
      'Change the variant and size: colours follow the tokens, ghost has no fill or border until focused.',
    controls: [
      choice('variant', 'Variant', 'filled', ['filled', 'outlined', 'ghost']),
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, state) {
      copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['variant', String(state.variant)],
        ['size', String(state.size)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['variant', 'outlined'],
      ['size', 'md'],
    ]),
);
