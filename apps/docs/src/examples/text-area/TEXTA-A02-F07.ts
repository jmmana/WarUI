import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F07',
    title: 'Pattern and format rules',
    description:
      'Validates text against declarative rules such as forbidden links or required keywords, highlighting matching spans with live messages.',
    expectedBehavior:
      'Violating the active rule highlights the offending text and shows a clear error message.',
    controls: [
      choice('rule', 'Format rule', 'noLinks', [
        'noLinks',
        'requireSummary',
        'patternOnly',
      ]),
    ],
    render(target, { rule }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Comment'],
        ['validate-on', 'always'],
      ];
      if (rule === 'patternOnly') {
        attrs.push(['pattern', '[A-Za-z\\s.,!?]+']);
        attrs.push(['pattern-message', 'Use letters and basic punctuation only']);
        attrs.push(['value', 'Order #12345 ready!']);
      } else if (rule === 'requireSummary') {
        attrs.push(['value', 'Quick update on the milestone.']);
      } else {
        attrs.push(['value', 'Check out https://example.com for details.']);
      }

      const el = textArea(doc, '', attrs) as HTMLElement & {
        validators: unknown[];
      };

      if (rule === 'noLinks') {
        el.validators = [
          {
            id: 'no-links',
            mode: 'forbid',
            pattern: 'https?://\\S+',
            message: 'Links are not permitted in this field',
          },
        ];
      } else if (rule === 'requireSummary') {
        el.validators = [
          {
            id: 'require-summary',
            mode: 'require',
            pattern: 'summary',
            message: 'Include the keyword "summary"',
          },
        ];
      }

      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Comment'],
      ['pattern', '[A-Za-z\\s.,!?]+'],
      ['pattern-message', 'Use letters and basic punctuation only'],
      ['validate-on', 'always'],
    ]),
);
