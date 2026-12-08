import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F02',
  'Target selection by selector or element',
  'Targets can be a selector, an element or a function, and are looked up when the step shows.',
  {
    setup: ({ s, stage, log, button, show }) => {
      const save = stage.querySelector('[data-part="save"]')!;
      s.steps = [
        {
          title: 'By selector',
          target: `.${stage.className} [data-part="search"]`,
        },
        { title: 'By element', target: save },
        {
          title: 'By function',
          target: () => stage.querySelector('[data-part="profile"]'),
        },
        { title: 'Missing target', target: '#nowhere', onMissing: 'center' },
      ];
      show();
      button('Next target', () => {
        s.next();
        log(`${s.targetElements[0]?.textContent ?? 'no element'} highlighted`);
      });
      button('Move the Save target', () => {
        (save as HTMLElement).style.marginTop = '5rem';
        s.position();
        log(s.getGeometry().holes[0] ?? 'no hole');
      });
    },
    code: "const save = stage.querySelector('[data-part=\"save\"]')!;\ns.steps = [\n  { title: 'By selector', target: `.${stage.className} [data-part=\"search\"]` },\n  { title: 'By element', target: save },\n  { title: 'By function', target: () => stage.querySelector('[data-part=\"profile\"]') },\n  { title: 'Missing target', target: '#nowhere', onMissing: 'center' },\n];\nshow();\nbutton('Next target', () => { s.next(); log(`${s.targetElements[0]?.textContent ?? 'no element'} highlighted`); });\nbutton('Move the Save target', () => { (save as HTMLElement).style.marginTop = '5rem'; s.position(); log(s.getGeometry().holes[0] ?? 'no hole'); });",
  },
);
