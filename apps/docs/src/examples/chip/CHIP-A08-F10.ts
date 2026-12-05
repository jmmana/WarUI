import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F10',
    title: 'Portals and micro-frontends',
    description:
      'registerChip({ prefix, registry }) registers an independent custom element tag, while mountChip(container, model, { prefix }) mounts into a chosen portal container and cleans up on destroy() with shadow-scoped styles.',
    expectedBehavior:
      'Both the default war-chip and the prefixed micro-frontend chip work independently inside the chosen container.',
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
        name: 'registerChip, mountChip',
        description:
          'Scoped custom element prefix registration and portal container lifecycle helper.',
      },
    ],
    async render(target, { prefix, container }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      host.dataset.portal = String(container);

      const primary = chip(doc, '', [
        ['label', 'war-chip'],
        ['variant', 'filter'],
      ]) as InstanceType<typeof m.WarChip>;
      const mounted = m.mountChip(
        host,
        { label: `${String(prefix)}-chip`, variant: 'filter', selected: true },
        { prefix: String(prefix) },
      );

      target.append(row(doc, primary), host);
      await Promise.all([primary.updateComplete, mounted.element.updateComplete]);
      target.append(
        readout(
          doc,
          `tags: war-chip + ${mounted.element.tagName.toLowerCase()} | container=${String(container)} | primary.selected=${String(primary.selected)} | scoped.selected=${String(mounted.element.selected)}`,
        ),
      );
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'war-chip'],
      ['variant', 'filter'],
    ]);
    return frame === 'html'
      ? `${base}\n// const handle = mountChip(portalEl, { label: 'shop-chip' }, { prefix: 'shop' });`
      : base;
  },
);
