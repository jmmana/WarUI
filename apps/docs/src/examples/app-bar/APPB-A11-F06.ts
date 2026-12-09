import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A11-F06',
'Testing hooks',
'State attributes and getState().',
{ attributes: [['test-id', 'main-bar'], ['position', 'sticky'], ['hide-on-scroll', true]],
setup: ({ bar, log, frame }) => {
const box = frame();
box.addEventListener('scroll', () => setTimeout(() => log(`data-war-scrolled=${bar.hasAttribute('data-war-scrolled')} data-war-hidden=${bar.hasAttribute('data-war-hidden')}`), 100));
},
code: 'const box = frame();\nbox.addEventListener(\'scroll\', () => setTimeout(() => log(`data-war-scrolled=${bar.hasAttribute(\'data-war-scrolled\')} data-war-hidden=${bar.hasAttribute(\'data-war-hidden\')}`), 100));' },
);
