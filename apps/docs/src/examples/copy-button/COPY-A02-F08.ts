import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F08',
    title: 'Preview of the copied text',
    description:
      'Shows a short, truncated preview of what was copied; sensitive values can be masked.',
    expectedBehavior:
      'Click: the tooltip shows the first characters. Switch the mask on to hide content and length.',
    controls: [
      choice('length', 'Preview length', '12', ['6', '12', '40']),
      { name: 'mask', label: 'Mask', type: 'checkbox', default: false },
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy key', [
        ['value', 'sk-live-4f9a7c1e82b34d5a9d0e'],
        ['preview-length', String(state.length)],
        ...(state.mask ? ([['preview-mask', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy key', [
      ['value', 'sk-live-4f9a7c1e82b34d5a9d0e'],
      ['preview-length', '12'],
    ]),
);
