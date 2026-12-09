import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F14',
  title: 'Quick Reply Chips',
  description: 'Offer ready-made answers as chips.',
  expectedBehavior:
    'In submit mode a chip answers at once. In prefill mode it fills the field for editing.',
  code: "input: { label: 'Reply', suggestions: ['Yes', 'No'], suggestionMode: 'prefill', onSubmit }",
  run({ toast, button, log }) {
    for (const suggestionMode of ['submit', 'prefill'] as const)
      button(suggestionMode, () =>
        toast('Ana: lunch today?', {
          duration: 0,
          input: {
            label: 'Reply',
            suggestions: ['Sure', 'Not today'],
            suggestionMode,
            onSubmit: (v) => log(`reply: ${v}`),
          },
        }),
      );
  },
});
