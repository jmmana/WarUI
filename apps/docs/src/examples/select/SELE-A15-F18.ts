import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F18',
  'Focus first invalid field',
  'focusIfInvalid() and errorSummaryItem() feed a page-level error summary.',
  {
    attributes: [
      ['required', true],
      ['name', 'pick'],
      ['label', 'Pick one'],
    ],
    actions: {
      Validate: (el) => {
        (el as unknown as { focusIfInvalid(): boolean }).focusIfInvalid();
      },
    },
    state: (el) =>
      JSON.stringify(
        (el as unknown as { errorSummaryItem(): unknown }).errorSummaryItem(),
      ),
  },
);
