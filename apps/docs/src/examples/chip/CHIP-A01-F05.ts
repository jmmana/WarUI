import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F05',
    title: 'Link chip',
    description:
      'A chip with an href is a real link. External links open safely and are announced as external.',
    expectedBehavior:
      'The chip navigates like a link; external adds a new-tab target and a screen-reader hint; disabled removes the link.',
    controls: [check('external', 'External'), check('disabled', 'Disabled')],
    render(target, { external, disabled }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['label', external ? 'Example site' : 'This page'],
        ['href', external ? 'https://example.com/' : '#chip-link'],
      ];
      if (external) attributes.push(['target', '_blank']);
      if (disabled) attributes.push(['disabled', true]);
      target.append(row(doc, chip(doc, '', attributes)));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Example site'],
      ['href', 'https://example.com/'],
      ['target', '_blank'],
    ]),
);
