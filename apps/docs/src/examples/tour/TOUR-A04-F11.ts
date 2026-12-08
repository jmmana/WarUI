import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F11',
  'Tour from documentation or a CMS',
  'A JSON definition is validated and loaded; broken data is refused and the old tour kept.',
  {
    setup: ({ s, log, button, show }) => {
      button('Load JSON', () =>
        log(
          `loaded: ${s.loadTour('{"steps":[{"title":"From the CMS","text":"Edited without code."}]}')}`,
        ),
      );
      button('Load broken JSON', () =>
        log(
          `loaded: ${s.loadTour('{"steps":[{}')}, steps kept: ${s.allSteps.length}`,
        ),
      );
      show();
    },
    code: 'button(\'Load JSON\', () => log(`loaded: ${s.loadTour(\'{"steps":[{"title":"From the CMS","text":"Edited without code."}]}\')}`));\nbutton(\'Load broken JSON\', () => log(`loaded: ${s.loadTour(\'{"steps":[{}\')}, steps kept: ${s.allSteps.length}`));\nshow();',
  },
);
