import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F03',
  'Rich text and markdown bodies',
  'Simple markdown becomes bold, lists and safe links; HTML stays text.',
  {
    setup: ({ s, show }) => {
      s.steps = [
        {
          title: 'Markdown',
          markdown:
            'Press **Save** to *keep* `changes`.\n- one\n- two [docs](https://example.com)\n<img src=x onerror=alert(1)> [bad](javascript:alert(1))',
        },
      ];
      show();
    },
    code: "s.steps = [{ title: 'Markdown', markdown: 'Press **Save** to *keep* `changes`.\\n- one\\n- two [docs](https://example.com)\\n<img src=x onerror=alert(1)> [bad](javascript:alert(1))' }];\nshow();",
  },
);
