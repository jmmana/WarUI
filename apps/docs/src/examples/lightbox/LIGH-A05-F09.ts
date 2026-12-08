import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F09',
  'Hotspots and tags on media',
  'Hotspots on the picture open popups.',
  {
    setup: ({ s, log, picture }) => {
      s.items = [
        {
          src: picture('Harbour', 200),
          alt: 'Harbour',
          hotspots: [
            { x: 70, y: 34, label: 'Sun', text: 'Low evening sun' },
            { x: 32, y: 55, label: 'Hill', text: 'The old lookout' },
          ],
        },
      ];
      s.addEventListener('war-hotspot-click', (event) =>
        log(
          (event as CustomEvent<{ hotspot: { label: string } }>).detail.hotspot
            .label,
        ),
      );
    },
    code: "s.items = [{ src: picture('Harbour', 200), alt: 'Harbour', hotspots: [{ x: 70, y: 34, label: 'Sun', text: 'Low evening sun' }, { x: 32, y: 55, label: 'Hill', text: 'The old lookout' }] }];\ns.addEventListener('war-hotspot-click', (event) => log((event as CustomEvent<{ hotspot: { label: string } }>).detail.hotspot.label));",
  },
);
