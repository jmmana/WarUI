import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F08',
  'Tooltips and hover content',
  'Button hints and hotspot details are reachable by focus.',
  {
    attributes: [
      ['mode', 'dock'],
      ['show-on-focus', true],
    ],
    setup: ({ s, el, picture }) => {
      s.items = [
        {
          src: picture('Focus me', 250),
          alt: 'Hotspot',
          hotspots: [
            { x: 70, y: 34, label: 'Sun', text: 'Opened from the keyboard' },
          ],
        },
      ];
      s.append(el('span', 'Tab to the + and press Enter', { slot: 'tooltip' }));
    },
    code: "s.items = [{ src: picture('Focus me', 250), alt: 'Hotspot', hotspots: [{ x: 70, y: 34, label: 'Sun', text: 'Opened from the keyboard' }] }];\ns.append(el('span', 'Tab to the + and press Enter', { slot: 'tooltip' }));",
  },
);
