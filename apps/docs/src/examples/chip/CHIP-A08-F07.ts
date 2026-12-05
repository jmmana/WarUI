import {
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F07',
    title: 'Server-side rendering and hydration',
    description:
      'renderChipHtml outputs deterministic declarative HTML and readable light DOM before client scripts run. When WarChip upgrades, server and client output match for the chosen locale with no hydration flicker.',
    expectedBehavior:
      'Server HTML and upgraded client chip display the same formatted count and label for every locale.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'ar-SA']),
    ],
    api: [
      {
        kind: 'function',
        name: 'renderChipHtml',
        description:
          'Deterministic SSR markup generator with declarative attributes and slotted light DOM.',
      },
    ],
    async render(target, { locale }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const loc = String(locale);
      const serverHtml = m.renderChipHtml({
        label: 'Inbox',
        value: 'inbox',
        variant: 'filter',
        count: 1500,
        lang: loc,
      });
      const host = doc.createElement('div');
      host.innerHTML = serverHtml;
      const el = host.firstElementChild as InstanceType<typeof m.WarChip>;
      el.locale = loc;
      el.countMax = 10000;

      target.append(row(doc, el));
      await el.updateComplete;

      const serverCount = new Intl.NumberFormat(loc).format(1500);
      const clientCount =
        el.shadowRoot?.querySelector('[part="count"]')?.textContent?.trim() ?? '';
      target.append(
        readout(doc, `server: ${serverCount} | client: ${clientCount}`),
        readout(doc, `SSR HTML: ${serverHtml}`),
      );
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Inbox'],
      ['variant', 'filter'],
      ['count', '1500'],
      ['locale', 'de-DE'],
    ]);
    return frame === 'html'
      ? `// Server: renderChipHtml({ label: 'Inbox', variant: 'filter', count: 1500, lang: 'de-DE' })\n${base}`
      : base;
  },
);
