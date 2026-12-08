import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A11-F10',
'Stacked bars',
'The second bar sticks below the first.',
{ attributes: [['position', 'sticky'], ['stack-order', '0']],
setup: ({ bar, doc, frame }) => {

const box = frame();
const second = doc.createElement('war-app-bar') as typeof bar;
second.position = 'sticky';
second.stackOrder = 1;
second.pageTitle = 'Secondary bar';
bar.after(second);
void box;
},
code: 'const box = frame();\nconst second = doc.createElement(\'war-app-bar\') as typeof bar;\nsecond.position = \'sticky\';\nsecond.stackOrder = 1;\nsecond.pageTitle = \'Secondary bar\';\nbar.after(second);\nvoid box;' },
);
