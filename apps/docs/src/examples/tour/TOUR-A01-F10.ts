import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F10',
  'Async and lazy steps',
  'A step waits for its target with a loading marker and reports a timeout.',
  {
    setup: ({ s, stage, button, el, show }) => {
      s.steps = [
        { title: 'Ready', text: 'Press Next, then add the report.' },
        {
          title: 'Report',
          waitFor: `.${stage.className} [data-late]`,
          timeout: 4000,
          target: `.${stage.className} [data-late]`,
        },
        { title: 'Never appears', waitFor: '#never', timeout: 500 },
      ];
      show();
      button('Next', () => s.next());
      button('Add the report', () =>
        stage.append(el('p', 'Report loaded', { 'data-late': '' })),
      );
    },
    code: "s.steps = [\n  { title: 'Ready', text: 'Press Next, then add the report.' },\n  { title: 'Report', waitFor: `.${stage.className} [data-late]`, timeout: 4000, target: `.${stage.className} [data-late]` },\n  { title: 'Never appears', waitFor: '#never', timeout: 500 },\n];\nshow();\nbutton('Next', () => s.next());\nbutton('Add the report', () => stage.append(el('p', 'Report loaded', { 'data-late': '' })));",
  },
);
