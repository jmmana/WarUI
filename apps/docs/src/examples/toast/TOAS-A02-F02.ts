import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F02',
  title: 'Title and description content',
  description:
    'A short title with an optional description; titleTag sets only the element.',
  expectedBehavior:
    'The title comes first, then the description. The h3 option changes semantics, not looks.',
  code: "toast.success('Export complete', {\n  description: 'report-q3.csv saved',\n  titleTag: 'h3',\n});",
  run({ toast, button }) {
    button('Title and description', () =>
      toast.success('Export complete', {
        description: 'report-q3.csv was saved to Downloads',
      }),
    );
    button('Title only', () => toast.success('Export complete'));
    button('As heading', () =>
      toast.info('Heading title', {
        description: 'Rendered as h3',
        titleTag: 'h3',
      }),
    );
  },
});
