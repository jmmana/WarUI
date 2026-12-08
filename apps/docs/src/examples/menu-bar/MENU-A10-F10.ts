import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A10-F10',
'Portals and micro-frontends',
'A copy under another tag works next to the first.',
{ setup: ({ bar, stage, doc }) => {

const view = doc.defaultView!;
const Base = bar.constructor as CustomElementConstructor;
if (!view.customElements.get('acme-menu-bar'))
  view.customElements.define('acme-menu-bar', class extends Base {});
const acme = doc.createElement('acme-menu-bar') as typeof bar;
acme.items = [{ id: 'x', label: 'Acme menu', children: [{ id: 'y', label: 'Action' }] }];
stage.append(acme);
},
code: 'const view = doc.defaultView!;\nconst Base = bar.constructor as CustomElementConstructor;\nif (!view.customElements.get(\'acme-menu-bar\'))\n  view.customElements.define(\'acme-menu-bar\', class extends Base {});\nconst acme = doc.createElement(\'acme-menu-bar\') as typeof bar;\nacme.items = [{ id: \'x\', label: \'Acme menu\', children: [{ id: \'y\', label: \'Action\' }] }];\nstage.append(acme);' },
);
