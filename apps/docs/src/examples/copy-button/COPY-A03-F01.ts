import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F01',
    title: 'Icon-only button',
    description:
      'Shows only an icon; the label is the accessible name and the tooltip, and the size is configurable.',
    expectedBehavior:
      'Hover (after the delay) or focus the button: a tooltip shows the name. Escape closes it. Turn icon-only off to compare.',
    controls: [
      toggle('iconOnly', 'Icon only', true),
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, state) {
      const attributes: [string, string | true][] = [
        ['value', 'WARUI-2026-LAUNCH'],
        ['label', 'Copy code'],
        ['size', String(state.size)],
      ];
      if (state.iconOnly) attributes.push(['icon-only', true]);
      copyButton(target, state.iconOnly ? '' : 'Copy code', attributes);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['label', 'Copy code'],
      ['icon-only', true],
    ]),
);
