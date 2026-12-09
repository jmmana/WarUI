import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F03',
  'Stroke data in JSON',
  'Strokes are JSON with position, pressure and time, and load back.',
  {
    setup: ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      let saved = '';
      button('Save', () => {
        saved = JSON.stringify(s.getStrokes());
        log(saved.slice(0, 120));
      });
      button('Clear', () => s.clear());
      button('Load', () => {
        s.value = saved;
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nlet saved = '';\nbutton('Save', () => { saved = JSON.stringify(s.getStrokes()); log(saved.slice(0, 120)); });\nbutton('Clear', () => s.clear());\nbutton('Load', () => { s.value = saved; });",
  },
);
