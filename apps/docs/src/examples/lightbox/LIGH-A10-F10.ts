import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F10',
  'Portals and micro-frontends',
  'registerAs defines a second tag that works in its own container.',
  {
    setup: async ({ s, stage, button, el }) => {
      const { WarLightbox } = await import('@warlockcode/warui');
      const tag = WarLightbox.registerAs(
        `acme${Math.random().toString(36).slice(2, 7)}`,
      );
      const other = el(tag) as InstanceType<typeof WarLightbox>;
      const container = el('div');
      container.append(other);
      stage.append(container);
      other.mode = 'dock';
      other.items = s.items;
      button(`Open ${tag}`, () => other.open(1));
    },
    code: "const { WarLightbox } = await import('@warlockcode/warui');\nconst tag = WarLightbox.registerAs(`acme${Math.random().toString(36).slice(2, 7)}`);\nconst other = el(tag) as InstanceType<typeof WarLightbox>;\nconst container = el('div');\ncontainer.append(other);\nstage.append(container);\nother.mode = 'dock';\nother.items = s.items;\nbutton(`Open ${tag}`, () => other.open(1));",
  },
);
