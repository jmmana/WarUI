import { check, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F09',
  title: 'Composable sub-parts: header, body, footer',
  description:
    'Fill the header and footer while the body and close button keep working.',
  expectedBehavior:
    'Header and footer render as named parts above and below the body; the close button can be hidden separately.',
  controls: [
    text('header', 'Header', 'Just now'),
    text('footer', 'Footer', 'Stored for 30 days'),
    check('close', 'Close button part', true),
  ],
  code: "toast('Backup finished', { header: 'Just now', footer: 'Stored for 30 days' });\n// ::part(header), ::part(footer), ::part(close)",
  run({ toast, button, values }) {
    button('Show with header and footer', () =>
      toast('Backup finished', {
        type: 'info',
        header:
          String(values.header) === 'hidden'
            ? undefined
            : String(values.header),
        footer:
          String(values.footer) === 'hidden'
            ? undefined
            : String(values.footer),
        closeButton: values.close ? 'always' : 'never',
        duration: 10000,
      }),
    );
  },
});
