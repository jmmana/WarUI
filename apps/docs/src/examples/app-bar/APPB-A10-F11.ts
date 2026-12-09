import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A10-F11',
'Micro-frontend tag scoping',
'A copy under another tag works next to the first.',
{ setup: ({ bar, stage, doc }) => {

const view = doc.defaultView!;
const Base = bar.constructor as CustomElementConstructor;
if (!view.customElements.get('acme-app-bar'))
  view.customElements.define('acme-app-bar', class extends Base {});
const acme = doc.createElement('acme-app-bar') as typeof bar;
acme.brandTitle = 'Other bundle';
stage.append(acme);
},
code: 'const view = doc.defaultView!;\nconst Base = bar.constructor as CustomElementConstructor;\nif (!view.customElements.get(\'acme-app-bar\'))\n  view.customElements.define(\'acme-app-bar\', class extends Base {});\nconst acme = doc.createElement(\'acme-app-bar\') as typeof bar;\nacme.brandTitle = \'Other bundle\';\nstage.append(acme);' },
);
