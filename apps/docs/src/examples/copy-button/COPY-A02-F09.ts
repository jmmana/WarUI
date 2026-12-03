import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F09',
    title: 'Error messages by cause',
    description:
      'Permission denied, no clipboard support and empty values each get their own translatable message; errorMessages overrides them.',
    expectedBehavior:
      'Pick a cause and click: the tooltip and the live region show the message of that cause.',
    controls: [
      choice('cause', 'Cause', 'denied', ['denied', 'unsupported', 'empty']),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy', [
        ['value', state.cause === 'empty' ? '' : 'WARUI-2026-LAUNCH'],
      ]);
      el.noManualFallback = true;
      el.noFallback = true;
      el.clipboard =
        state.cause === 'denied'
          ? {
              writeText: () =>
                Promise.reject(
                  Object.assign(new Error('x'), { name: 'NotAllowedError' }),
                ),
            }
          : state.cause === 'unsupported'
            ? { writeText: () => Promise.reject(new Error('x')) }
            : undefined;
      el.errorMessages = { empty: 'Type something first' };
    },
  },
  (frame) => copyButtonSource(frame, 'Copy', [['value', 'WARUI-2026-LAUNCH']]),
);
