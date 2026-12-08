import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'TEXT-A13-F20',
  title: 'Element Registration, Tag Scoping and Tree-Shaking',
  description:
    'Load the element on demand, or register it again under a prefixed tag.',
  tag: 'war-text-box',
  markup: '<war-text-box label="Original tag"></war-text-box>',
  code: "await registerTextBoxAs('shop'); // <shop-text-box>",
  actions: [
    [
      'registerTextBoxAs("shop")',
      async (element) => {
        const { registerTextBoxAs } = await import('@warlockcode/warui');
        const tag = await registerTextBoxAs('shop');
        const copy = element.ownerDocument.createElement(tag);
        copy.setAttribute('label', `<${tag}>`);
        element.after(copy);
        return `${tag} registered next to war-text-box`;
      },
    ],
  ],
});
