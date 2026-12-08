import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F10',
  'Portals and micro-frontends',
  'registerAs defines a second tag that works in its own container.',
  {
    setup: async ({ stage, log, button, el }) => {
      const { WarTour } = await import('@warlockcode/warui');
      const tag = WarTour.registerAs(
        `acme${Math.random().toString(36).slice(2, 7)}`,
      );
      const container = el('div');
      const other = el(tag) as InstanceType<typeof WarTour>;
      container.append(other);
      stage.append(container);
      other.mode = 'inline';
      other.steps = [{ title: `Running as ${tag}` }];
      other.start();
      button(`Registered ${tag}`, () =>
        log(`${tag}: ${other instanceof WarTour}`),
      );
    },
    code: "const { WarTour } = await import('@warlockcode/warui');\nconst tag = WarTour.registerAs(`acme${Math.random().toString(36).slice(2, 7)}`);\nconst container = el('div');\nconst other = el(tag) as InstanceType<typeof WarTour>;\ncontainer.append(other);\nstage.append(container);\nother.mode = 'inline';\nother.steps = [{ title: `Running as ${tag}` }];\nother.start();\nbutton(`Registered ${tag}`, () => log(`${tag}: ${other instanceof WarTour}`));",
  },
);
