import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F07',
'Context menu from the same definition',
'Right click the box to get the Edit menu there.',
{ setup: ({ bar, stage, doc, el }) => {

const context = doc.createElement('war-context-menu') as HTMLElement & { items: unknown };
const area = el('div', 'Right click for Edit', { slot: 'trigger', style: 'padding:2rem;border:1px dashed' });
context.append(area);
context.items = bar.items?.[1]?.children;
stage.append(context);
},
code: 'const context = doc.createElement(\'war-context-menu\') as HTMLElement & { items: unknown };\nconst area = el(\'div\', \'Right click for Edit\', { slot: \'trigger\', style: \'padding:2rem;border:1px dashed\' });\ncontext.append(area);\ncontext.items = bar.items?.[1]?.children;\nstage.append(context);' },
);
