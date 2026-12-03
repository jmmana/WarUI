import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F06',
    title: 'Code block overlay',
    description:
      'Floats in the corner of a code block, visible on hover or focus; touch screens keep it visible.',
    expectedBehavior:
      'Hover the code block or Tab into it: the button appears in the corner. Without hover and focus it is hidden.',
    controls: [toggle('overlay', 'Overlay', true)],
    render(target, state) {
      const pre = stage(
        target,
        'pre',
        'pnpm add @warlockcode/warui',
        'position:relative;margin:0;padding:1rem 3rem 1rem 1rem;overflow:auto',
      );
      const attributes: [string, string | true][] = [
        ['value', 'pnpm add @warlockcode/warui'],
        ['icon-only', true],
        ['label', 'Copy command'],
        ['variant', 'ghost'],
        ['size', 'sm'],
      ];
      if (state.overlay) attributes.push(['overlay', true]);
      plainButton(pre, '', attributes);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['value', 'pnpm add @warlockcode/warui'],
      ['icon-only', true],
      ['label', 'Copy command'],
      ['overlay', true],
    ]),
);
