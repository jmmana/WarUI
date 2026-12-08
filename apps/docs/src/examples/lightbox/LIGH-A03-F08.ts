import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F08',
  'Grouping and several sets',
  'Each trigger opens its own set.',
  {
    attributes: [
      ['mode', 'dock'],
      ['trigger', '[data-group]'],
    ],
    setup: ({ s, stage, log, el }) => {
      s.items = s.items.map((item, i) => ({
        ...item,
        group: i < 2 ? 'coast' : 'land',
      }));
      for (const group of ['coast', 'land'])
        stage.append(
          el('button', `Open ${group}`, {
            type: 'button',
            'data-group': group,
            'data-index': '0',
          }),
        );
      s.addEventListener('war-group-change', (event) =>
        log((event as CustomEvent).detail),
      );
    },
    code: "s.items = s.items.map((item, i) => ({ ...item, group: i < 2 ? 'coast' : 'land' }));\nfor (const group of ['coast', 'land']) stage.append(el('button', `Open ${group}`, { type: 'button', 'data-group': group, 'data-index': '0' }));\ns.addEventListener('war-group-change', (event) => log((event as CustomEvent).detail));",
  },
);
