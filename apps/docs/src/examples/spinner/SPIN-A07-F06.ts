import {
  action,
  card,
  choice,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const PRESETS: Readonly<Record<string, { lang: string; dir: 'ltr' | 'rtl' }>> = {
  'en-US / ltr': { lang: 'en-US', dir: 'ltr' },
  'ar-SA / rtl': { lang: 'ar-SA', dir: 'rtl' },
  'es-ES / ltr': { lang: 'es-ES', dir: 'ltr' },
};

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F06',
    title: 'Runtime lang and dir mutation reactivity',
    description:
      'Observes runtime mutations to `lang` and `dir` on ancestor elements while mounted, updating label placement, localized strings, and `aria-valuetext` in place without resetting `value` or `spinning`.',
    expectedBehavior:
      'Toggling language mirrors placement and translates labels while preserving `value={68}` and active loading state.',
    controls: [
      choice('preset', 'Initial language', 'en-US / ltr', [
        'en-US / ltr',
        'ar-SA / rtl',
        'es-ES / ltr',
      ]),
    ],
    render(target, { preset }) {
      const doc = target.ownerDocument;
      const initial = PRESETS[String(preset)] ?? { lang: 'en-US', dir: 'ltr' };
      const container = doc.createElement('div');
      container.lang = initial.lang;
      container.dir = initial.dir;
      const el = liveSpinner(doc, [
        ['size', 'lg'],
        ['determinate', true],
        ['value', '68'],
        ['show-value', true],
        ['label-placement', 'end'],
      ]);
      const status = paragraph(doc, '');
      status.style.fontFamily = 'monospace';
      status.style.fontSize = 'var(--war-font-size-xs)';
      const refresh = (): void => {
        void el.updateComplete.then(() => {
          status.textContent =
            `locale=${el.resolvedLocale} · dir=${el.resolvedDirection} · ` +
            `value=${el.value} · spinning=${String(el.spinning)} · ` +
            `aria-valuetext="${el.getAttribute('aria-valuetext') ?? ''}"`;
        });
      };
      const switchTo = (key: string): void => {
        const next = PRESETS[key];
        if (!next) return;
        container.lang = next.lang;
        container.dir = next.dir;
        queueMicrotask(refresh);
      };
      container.append(card(doc, el));
      const buttons = Object.keys(PRESETS).map((key) =>
        action(doc, key, () => switchTo(key)),
      );
      target.append(container, ...buttons, status);
      refresh();
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '68'],
      ['show-value', true],
      ['label-placement', 'end'],
    ]),
);
