import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

const intents = [
  'primary',
  'secondary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F05',
    title: 'Link-style variant',
    description:
      'Inline hyperlink-styled action that sits on the text baseline and switches between button and anchor semantics.',
    expectedBehavior:
      'With an empty href it renders a button element; with an href it renders an anchor. Underline obeys the selected mode.',
    controls: [
      choice('underline', 'Underline', 'hover', ['always', 'hover', 'none']),
      {
        name: 'href',
        label: 'Href (empty = button)',
        type: 'text',
        default: '',
      },
      choice('intent', 'Intent', 'primary', intents),
    ],
    render(target, { underline, href, intent }) {
      const doc = target.ownerDocument;
      const p = doc.createElement('p');
      p.style.margin = '0';
      p.append("Didn't get the email? ");
      const attrs: [string, string][] = [
        ['variant', 'link'],
        ['underline', String(underline)],
        ['intent', String(intent)],
      ];
      if (String(href).trim()) attrs.push(['href', String(href).trim()]);
      p.append(button(doc, 'Resend', attrs));
      target.append(p);
    },
  },
  (frame) =>
    buttonSource(frame, 'Resend', [
      ['variant', 'link'],
      ['underline', 'hover'],
    ]),
);
