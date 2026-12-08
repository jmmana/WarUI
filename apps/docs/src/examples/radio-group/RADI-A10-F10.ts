import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F10', {
  title: 'Portals and micro-frontends',
  text: 'The group can be registered under a private tag.',
  async setup({ element, button }) {
    const { registerRadioGroupAs } = await import('@warlockcode/warui');
    button('Add acme-radio-group', () => {
      registerRadioGroupAs('acme-radio-group');
      const other = element.ownerDocument.createElement('acme-radio-group');
      Object.assign(other, { label: 'Private tag', options: element.options });
      element.after(other);
    });
  },
});
