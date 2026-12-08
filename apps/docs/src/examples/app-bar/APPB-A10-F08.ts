import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A10-F08',
'Native form search',
'The search is a real GET form with your field name.',
{ attributes: [['show-search', true], ['search-name', 'term'], ['menu-button', 'never']],
setup: ({ bar, log, button }) => {

bar.items = [];
button('Inspect form', () => {
  bar.searchAction = '/search';
  void bar.updateComplete.then(() => {
    const form = bar.shadowRoot!.querySelector('form')!;
    log(`${form.method} ${form.getAttribute('action')} field=${form.querySelector('input')!.name}`);
  });
});
},
code: 'bar.items = [];\nbutton(\'Inspect form\', () => {\n  bar.searchAction = \'/search\';\n  void bar.updateComplete.then(() => {\n    const form = bar.shadowRoot!.querySelector(\'form\')!;\n    log(`${form.method} ${form.getAttribute(\'action\')} field=${form.querySelector(\'input\')!.name}`);\n  });\n});' },
);
