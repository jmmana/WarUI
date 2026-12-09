import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F10',
  'Portals and micro-frontends',
  'registerAs defines a second copy under your own prefix.',
  {
    setup: async ({ d, stage, el }) => {
      const { WarAnchor } = await import('@warlockcode/warui');
      const tag = WarAnchor.registerAs(
        `acme${Math.random().toString(36).slice(2, 6)}`,
      );
      const other = el(tag, '', {
        label: tag,
        style: 'order:3',
      }) as import('@warlockcode/warui').WarAnchor;
      other.items = d.items;
      other.container = d.container;
      stage.append(other);
    },
    code: "const { WarAnchor } = await import('@warlockcode/warui');\nconst tag = WarAnchor.registerAs(`acme${Math.random().toString(36).slice(2, 6)}`);\nconst other = el(tag, '', { label: tag, style: 'order:3' }) as import('@warlockcode/warui').WarAnchor;\nother.items = d.items;\nother.container = d.container;\nstage.append(other);",
  },
);
