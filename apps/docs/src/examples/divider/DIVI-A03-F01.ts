import {
  check,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

const items = ['Inbox', 'Drafts', 'Sent'];

export default dividerExample(
  {
    featureId: 'DIVI-A03-F01',
    title: 'Between list items',
    description:
      'Draws item separators in a list, with an optional inset and no line after the last item.',
    expectedBehavior:
      'A line sits between the items only; the last divider is hidden. Inset indents the line.',
    controls: [check('inset', 'Inset', false)],
    render(target, { inset }) {
      const doc = target.ownerDocument;
      const children: Node[] = [];
      for (const item of items) {
        children.push(host(doc, 'div', { role: 'listitem' }, text(doc, item)));
        children.push(
          divider(doc, '', [
            ['for', 'list'],
            ...(inset ? ([['inset', 'start']] as const) : []),
          ]),
        );
      }
      target.append(host(doc, 'div', { role: 'list' }, ...children));
    },
  },
  (frame) => dividerSource(frame, '', [['for', 'list'], ['inset', 'start']]),
);
