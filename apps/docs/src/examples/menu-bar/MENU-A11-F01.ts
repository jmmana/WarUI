import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F01',
'Rendering cost and frame budget',
'Time from change to painted bar.',
{ setup: ({ bar, log, button }) => {

button('Measure', () => {
  const start = performance.now();
  bar.items = [...(bar.items ?? [])];
  void bar.updateComplete.then(() => log(`render ${(performance.now() - start).toFixed(1)} ms of 16 ms`));
});
},
code: 'button(\'Measure\', () => {\n  const start = performance.now();\n  bar.items = [...(bar.items ?? [])];\n  void bar.updateComplete.then(() => log(`render ${(performance.now() - start).toFixed(1)} ms of 16 ms`));\n});' },
);
