import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A11-F01',
'Batched scroll handling',
'Many scroll events produce one update per frame.',
{ attributes: [['position', 'sticky']],
setup: ({ bar, log, button, frame }) => {

const box = frame();
button('Scroll 100 times', () => {
  const before = bar.diagnostics().scrollUpdates;
  for (let i = 0; i < 100; i++) { box.scrollTop = i * 3; box.dispatchEvent(new Event('scroll')); }
  setTimeout(() => log(`100 events, ${bar.diagnostics().scrollUpdates - before} update(s)`), 200);
});
},
code: 'const box = frame();\nbutton(\'Scroll 100 times\', () => {\n  const before = bar.diagnostics().scrollUpdates;\n  for (let i = 0; i < 100; i++) { box.scrollTop = i * 3; box.dispatchEvent(new Event(\'scroll\')); }\n  setTimeout(() => log(`100 events, ${bar.diagnostics().scrollUpdates - before} update(s)`), 200);\n});' },
);
