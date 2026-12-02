import {
  badge,
  badgeExample,
  badgeSource,
  check,
  readout,
  row,
} from '../../lib/badge-example.js';

type Named = HTMLElement & { accessibleName: string; describe(): string };

export default badgeExample(
  {
    featureId: 'BADG-A05-F01',
    title: 'Role and accessible name',
    description:
      'A badge takes its accessible name from label, else from its visible text. A focusable badge (with a tooltip) has the group role, and its kind (count or dot), status and anchor are linked as a description with aria-describedby. A badge without any text or label warns in development.',
    expectedBehavior:
      'The readout shows the computed name and the description; turning the label off falls back to the visible text.',
    controls: [check('label', 'Label on', true)],
    async render(target, { label }) {
      const doc = target.ownerDocument;
      const el = badge(doc, '', [
        ['text', '3'],
        ['placement', 'top-end'],
        ['tooltip', 'Unread messages in your inbox'],
        ...(label ? ([['label', '3 unread messages']] as [string, string][]) : []),
      ]) as Named & { updateComplete: Promise<boolean> };
      const output = readout(doc);
      target.append(row(doc, el), output);
      await el.updateComplete;
      output.textContent = `name: ${el.accessibleName}\ndescription: ${el.describe()}`;
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '3'],
      ['placement', 'top-end'],
      ['tooltip', 'Unread messages in your inbox'],
      ['label', '3 unread messages'],
    ]),
);
