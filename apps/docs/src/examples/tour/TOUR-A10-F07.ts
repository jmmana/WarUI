import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F07',
  'Server-side rendering and hydration',
  'Server markup shows the first step without scripts and upgrades without a jump.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      const { renderWarTourSsr } = await import('@warlockcode/warui');
      const markup = renderWarTourSsr(s.steps, 'Server tour');
      log(markup.slice(0, 100));
      const server = el('div');
      server.innerHTML = markup;
      stage.append(server);
      button('Hydrate and start', () => {
        const tour = server.querySelector('war-tour')!;
        tour.steps = s.steps;
        log(`started: ${tour.start()}`);
      });
    },
    code: "const { renderWarTourSsr } = await import('@warlockcode/warui');\nconst markup = renderWarTourSsr(s.steps, 'Server tour');\nlog(markup.slice(0, 100));\nconst server = el('div');\nserver.innerHTML = markup;\nstage.append(server);\nbutton('Hydrate and start', () => { const tour = server.querySelector('war-tour')!; tour.steps = s.steps; log(`started: ${tour.start()}`); });",
  },
);
