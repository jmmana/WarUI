import {
  action,
  block,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F11',
    title: 'Responsive card and form section rhythm',
    description:
      'A settings page built from nested stacks: a section stack, field groups, wrapped tags and an action row.',
    expectedBehavior:
      'Sections, field groups and action rows adapt across the 375, 768 and 1280 viewports.',
    controls: [
      choice('width', 'Viewport', '375', ['375', '768', '1280']),
      check('divider', 'Divider', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const width = String(values['width']);
      const page = stack(
        doc,
        [
          ['gap', 'lg'],
          ['divider', values['divider'] === true],
        ],
        0,
      );
      const fields = stack(
        doc,
        [
          ['responsive-axis', 'base:column md:row'],
          ['responsive-gap', 'base:sm md:md'],
          ['viewport-width', width],
        ],
        0,
      );
      for (const label of ['First name', 'Last name', 'Email'])
        fields.append(block(doc, label));
      const tags = stack(
        doc,
        [
          ['axis', 'row'],
          ['wrap', true],
          ['gap', 'xs'],
        ],
        0,
      );
      for (const label of ['Design', 'Billing', 'Security', 'Alerts', 'Team'])
        tags.append(block(doc, label));
      const actions = stack(
        doc,
        [
          ['responsive-axis', 'base:column sm:row'],
          ['responsive-align', 'base:stretch sm:center'],
          ['justify', 'end'],
          ['viewport-width', width],
        ],
        0,
      );
      actions.append(
        action(doc, 'Cancel', () => undefined),
        action(doc, 'Save', () => undefined),
      );
      page.append(fields, tags, actions);
      target.append(
        box(
          doc,
          `inline-size:${width}px;max-inline-size:100%;padding:0.5rem`,
          page,
        ),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['responsive-axis', 'base:column md:row'],
      ['gap', 'lg'],
    ]),
);
