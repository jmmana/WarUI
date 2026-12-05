import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F10',
  title: 'Portals and micro-frontends',
  description:
    'registerBadge({ prefix, registry }) registers a version under its own tag prefix or in a scoped registry, so two versions run side by side without clashing. Registering the same prefix twice is safe.',
  expectedBehavior: 'Both prefixed badges work independently.',
  controls: [
    {
      name: 'prefix',
      label: 'Second prefix',
      type: 'select',
      default: 'demo',
      options: [
        { value: 'demo', label: 'demo' },
        { value: 'shop', label: 'shop' },
        { value: 'admin', label: 'admin' },
      ],
    },
    { name: 'twice', label: 'Register twice', type: 'boolean', default: true },
  ],
  apiName: 'container, registerAs(), tagPrefix',
  label: '',
  attributes: (v) => [['value', '1']],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    const tag = m.registerBadge({ prefix: String(v.prefix) });
    if (v.twice) m.registerBadge({ prefix: String(v.prefix) });
    const other = el.ownerDocument.createElement(tag) as typeof el;
    other.setAttribute('value', '10');
    el.after(other);
    await other.updateComplete;
    el.increment();
    other.increment(5);
    el.dataset.report = `tag: ${tag}\nwar-badge: ${String(el.value)}\n${tag}: ${String(other.value)}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '1']],
  sourceExtra: "registerBadge({ prefix: 'shop' }); // <shop-badge>",
});
