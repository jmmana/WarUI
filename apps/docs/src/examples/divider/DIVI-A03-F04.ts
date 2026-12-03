import {
  check,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F04',
    title: 'Between cards and sections',
    description:
      'Separates sections with a full-width or contained line and section spacing.',
    expectedBehavior:
      'The line spans the section; Contained shortens it to half the width. It avoids page breaks in print.',
    controls: [check('contained', 'Contained', false)],
    render(target, { contained }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          'div',
          {},
          host(doc, 'section', {}, text(doc, 'Overview')),
          divider(
            doc,
            '',
            contained
              ? [
                  ['for', 'section'],
                  ['length', '50%'],
                ]
              : [['for', 'section']],
          ),
          host(doc, 'section', {}, text(doc, 'Details')),
        ),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['for', 'section'], ['length', '50%']]),
);
