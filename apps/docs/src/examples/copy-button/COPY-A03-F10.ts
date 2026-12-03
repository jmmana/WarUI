import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F10',
    title: 'Shape and radius',
    description:
      'Circle, rounded, square and pill shapes through tokens; touch targets stay at least 44 pixels on coarse pointers.',
    expectedBehavior:
      'Change the shape: the corners follow. A circle is round for the icon-only button.',
    controls: [
      choice('shape', 'Shape', 'rounded', [
        'circle',
        'rounded',
        'square',
        'pill',
      ]),
      toggle('iconOnly', 'Icon only', true),
    ],
    render(target, state) {
      const attributes: [string, string | true][] = [
        ['value', 'WARUI-2026-LAUNCH'],
        ['label', 'Copy code'],
        ['shape', String(state.shape)],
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
      ['shape', 'circle'],
    ]),
);
