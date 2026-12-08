import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F06',
  'Inline HTML and custom content',
  'HTML items and slotted content appear in the slide; scripts are removed.',
  {
    setup: ({ s, el }) => {
      s.items = [
        {
          type: 'html',
          title: 'Markup',
          html: '<h3>Release notes</h3><p>Rich <strong>formatting</strong> works.</p><img src="x" onerror="alert(1)">',
        },
        { type: 'html', title: 'Slot' },
      ];
      s.append(
        el('p', 'This paragraph comes from slot="slide".', { slot: 'slide' }),
      );
    },
    code: "s.items = [{ type: 'html', title: 'Markup', html: '<h3>Release notes</h3><p>Rich <strong>formatting</strong> works.</p><img src=\"x\" onerror=\"alert(1)\">' }, { type: 'html', title: 'Slot' }];\ns.append(el('p', 'This paragraph comes from slot=\"slide\".', { slot: 'slide' }));",
  },
);
