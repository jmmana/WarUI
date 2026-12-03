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
    featureId: 'DIVI-A03-F02',
    title: 'Within menus and dropdowns',
    description:
      'Separates groups inside menus, with an optional heading. Edge and empty-group dividers are hidden.',
    expectedBehavior:
      'Dividers appear between menu groups; the heading control labels the second separator.',
    controls: [check('heading', 'Group heading', false)],
    render(target, { heading }) {
      const doc = target.ownerDocument;
      const entry = (name: string) =>
        host(doc, 'div', { role: 'menuitem', tabindex: '-1' }, text(doc, name));
      target.append(
        host(
          doc,
          'div',
          { role: 'menu', 'aria-label': 'Actions' },
          divider(doc, '', [['for', 'menu']]),
          entry('Open'),
          entry('Rename'),
          divider(doc, '', [['for', 'menu']]),
          divider(doc, '', [['for', 'menu']]),
          entry('Copy'),
          divider(
            doc,
            '',
            heading
              ? [
                  ['for', 'menu'],
                  ['label', 'Danger zone'],
                ]
              : [['for', 'menu']],
          ),
          entry('Delete'),
          divider(doc, '', [['for', 'menu']]),
        ),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['for', 'menu'], ['label', 'Danger zone']]),
);
