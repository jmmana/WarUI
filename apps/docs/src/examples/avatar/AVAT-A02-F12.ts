import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  row,
} from '../../lib/avatar-example.js';

/** A wide transparent logo as a data URI so the example needs no network. */
const LOGO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 20'><rect width='80' height='20' rx='4' fill='gray'/></svg>";

export default avatarExample(
  {
    featureId: 'AVAT-A02-F12',
    title: 'Square crop for brands and organisations',
    description:
      'fit="contain" is the logo mode: the image is never cropped, it sits on a neutral background and gets the padding set by padding (xs to lg, default sm). Wide and transparent logos stay fully visible. The default fit="cover" fills the avatar.',
    expectedBehavior:
      'Toggling logo mode shows the whole wide logo with padding instead of a cropped one.',
    controls: [check('logo', 'Logo mode', true)],
    render(target, { logo }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['name', 'Acme Corp'],
        ['size', 'xl'],
        ['shape', 'square'],
        ['src', LOGO],
      ];
      if (logo) attributes.push(['fit', 'contain'], ['padding', 'sm']);
      target.append(row(doc, avatar(doc, '', attributes)));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Acme Corp'],
      ['src', 'acme-logo.svg'],
      ['shape', 'square'],
      ['fit', 'contain'],
      ['padding', 'sm'],
    ]),
);
