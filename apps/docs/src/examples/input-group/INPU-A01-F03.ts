import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F03',
  'Multiple addons per side',
  'Several addons per side follow their order and share borders.',
  {
    attributes: [['label', 'Phone']],
    setup: ({ g, button }) => {
      g.addons = [
        { id: 'code', content: '+57', order: 2 },
        { id: 'flag', content: '🇨🇴', order: 1 },
        { id: 'ext', content: 'ext.', side: 'end' },
      ];
      button(
        'Swap order',
        () =>
          (g.addons = g.addons!.map((a) => ({
            ...a,
            order: 3 - (a.order ?? 0),
          }))),
      );
    },
    code: "g.addons = [{ id: 'code', content: '+57', order: 2 }, { id: 'flag', content: '\ud83c\udde8\ud83c\uddf4', order: 1 }, { id: 'ext', content: 'ext.', side: 'end' }];\nbutton('Swap order', () => (g.addons = g.addons!.map((a) => ({ ...a, order: 3 - (a.order ?? 0) }))));",
  },
);
