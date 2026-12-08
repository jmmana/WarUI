import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F04',
  'Step content and rich bodies',
  'Steps carry an image, a list and slotted content; text is never parsed as HTML.',
  {
    setup: ({ s, el, show }) => {
      s.steps = [
        {
          title: 'Rich body',
          text: '<b>Shown as text</b>',
          image:
            'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22240%22 height=%2260%22%3E%3Crect width=%22240%22 height=%2260%22 fill=%22gray%22/%3E%3C/svg%3E',
          alt: 'Cover',
          list: ['First point', 'Second point'],
          slot: 'body',
          footer: 'Footer note',
        },
      ];
      s.append(
        el('em', 'This line comes through slot="body".', { slot: 'body' }),
      );
      show();
    },
    code: "s.steps = [{ title: 'Rich body', text: '<b>Shown as text</b>', image: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22240%22 height=%2260%22%3E%3Crect width=%22240%22 height=%2260%22 fill=%22gray%22/%3E%3C/svg%3E', alt: 'Cover', list: ['First point', 'Second point'], slot: 'body', footer: 'Footer note' }];\ns.append(el('em', 'This line comes through slot=\"body\".', { slot: 'body' }));\nshow();",
  },
);
