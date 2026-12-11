import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A10-F18',
    title: 'CSS Modules and cascade layers',
    description:
      'Declare @layer war.base, war.components before layered consumer styles. All shadow defaults live in war.components. Document styles cross the shadow boundary through ::part or tokens; a module class alone cannot cross it.',
    expectedBehavior:
      'The module class is preserved on the selected part. An unlayered ::part rule overrides library spacing without removing focus styles. For browsers without layers, supply your complete token-based stylesheet as the fallback.',
    controls: [choice('slot', 'Part', ['base', 'label'], 'base')],
    render(target, { slot }) {
      const doc = target.ownerDocument;
      const el = button(doc, 'Module styled');
      el.classList.add('Button_cta_a8f');
      const sheet = doc.createElement('style');
      sheet.textContent = `.Button_cta_a8f::part(${slot === 'label' ? 'label' : 'base'}) { letter-spacing: 0.12em; }`;
      const info = doc.createElement('pre');
      info.textContent = sheet.textContent;
      target.append(sheet, el, info);
    },
  },
  (frame) => buttonSource(frame, 'Module styled'),
);
