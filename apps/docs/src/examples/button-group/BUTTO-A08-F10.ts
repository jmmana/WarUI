import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['One', 'one'],
  ['Two', 'two'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F10',
    title: 'Portals and micro-frontends',
    description:
      'registerButtonGroup({ prefix, registry }) registers an independent custom element tag, while mountButtonGroup(container, model, { prefix }) mounts into a chosen portal container and cleans up on destroy() with shadow-scoped styles.',
    expectedBehavior:
      'Both the default war-button-group and the prefixed micro-frontend group operate independently inside the chosen container.',
    controls: [
      choice('prefix', 'Second prefix', 'demo', ['demo', 'shop', 'admin']),
      choice('container', 'Mount target', 'portal-host', [
        'portal-host',
        'inline',
      ]),
    ],
    api: [
      {
        kind: 'function',
        name: 'registerButtonGroup, mountButtonGroup',
        description:
          'Scoped custom element prefix registration and portal container lifecycle helper.',
      },
    ],
    async render(target, { prefix, container }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      host.dataset.portal = String(container);
      host.style.marginBlockStart = '0.5rem';

      const primary = valuedGroup(doc, items, [
        ['label', 'war-button-group'],
        ['mode', 'single'],
        ['value', 'one'],
      ]) as InstanceType<typeof m.WarButtonGroup>;

      const mounted = m.mountButtonGroup(
        host,
        {
          label: `${String(prefix)}-button-group`,
          mode: 'single',
          value: 'two',
          items: items.map(([label, value]) => ({ label, value })),
        },
        { prefix: String(prefix) },
      );

      target.append(primary, host);
      await Promise.all([
        primary.updateComplete,
        mounted.element.updateComplete,
      ]);

      const info = doc.createElement('output');
      info.style.display = 'block';
      info.style.marginBlockStart = '0.5rem';
      info.textContent = `tags: war-button-group + ${mounted.element.tagName.toLowerCase()} | container=${String(container)} | primary=${JSON.stringify(primary.selectedValues)} | scoped=${JSON.stringify(mounted.element.selectedValues)}`;
      target.append(info);
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'war-button-group'],
      ['mode', 'single'],
    ]);
    return frame === 'html'
      ? `${base}\n// const handle = mountButtonGroup(portalEl, { label: 'shop-button-group', items: [...] }, { prefix: 'shop' });`
      : base;
  },
);
