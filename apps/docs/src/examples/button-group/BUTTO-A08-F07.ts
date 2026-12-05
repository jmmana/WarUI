import {
  buttonGroupExample,
  choice,
  valuedSource,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Start', 'start'],
  ['Center', 'center'],
  ['End', 'end'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F07',
    title: 'Server-side rendering and hydration',
    description:
      'renderButtonGroupHtml outputs deterministic declarative HTML and readable light DOM before client scripts run. When WarButtonGroup upgrades, server and client output match for every locale with no hydration flicker.',
    expectedBehavior:
      'Server HTML and upgraded client group render the same light-DOM buttons and selected value for the chosen locale.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'ar-SA']),
    ],
    api: [
      {
        kind: 'function',
        name: 'renderButtonGroupHtml',
        description:
          'Deterministic SSR markup generator with declarative attributes and slotted light DOM.',
      },
    ],
    async render(target, { locale }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const loc = String(locale);
      const dir = loc.startsWith('ar') ? 'rtl' : 'ltr';
      const serverHtml = m.renderButtonGroupHtml({
        label: 'Alignment',
        mode: 'single',
        value: 'center',
        items: items.map(([label, value]) => ({ label, value })),
        lang: loc,
        dir,
      });

      const host = doc.createElement('div');
      host.innerHTML = serverHtml;
      const group = host.firstElementChild as InstanceType<
        typeof m.WarButtonGroup
      >;
      const beforeText = group.textContent;

      target.append(group);
      await group.updateComplete;

      const compare = doc.createElement('output');
      compare.style.display = 'block';
      compare.style.marginBlockStart = '0.5rem';
      compare.textContent = `server text="${beforeText ?? ''}" | client text="${group.textContent ?? ''}" | selected=${JSON.stringify(group.selectedValues)} | dir=${dir}`;

      const markup = doc.createElement('output');
      markup.style.display = 'block';
      markup.style.marginBlockStart = '0.25rem';
      markup.textContent = `SSR HTML: ${serverHtml}`;

      target.append(compare, markup);
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Alignment'],
      ['mode', 'single'],
      ['value', 'center'],
      ['lang', 'de-DE'],
    ]);
    return frame === 'html'
      ? `// Server: renderButtonGroupHtml({ label: 'Alignment', mode: 'single', value: 'center', items: [...], lang: 'de-DE' })\n${base}`
      : base;
  },
);
