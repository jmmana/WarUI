import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F13',
  'Logical resize handles',
  'The inline-end handle is on the right in ltr and on the left in rtl.',
  {
    code: "{ dir: 'ltr' }",
    setup({ language, select, toggle }) {
      select('dir', ['ltr', 'rtl'], 'ltr', (value) =>
        language.setDir(value as 'rtl'),
      );
      select(
        'Handles',
        [
          'inline-end, block-end, end-end',
          'inline-start, inline-end',
          'start-start, end-end',
        ],
        'inline-end, block-end, end-end',
        (value) => language.setResizeHandles(value.split(', ')),
      );
      toggle('Show handle label', false, (value) =>
        value
          ? language.openTooltip('.handle:not([data-edge])')
          : language.closeTooltip(),
      );
      language.setResizeHandles(['inline-end', 'block-end', 'end-end']);
    },
  },
);
