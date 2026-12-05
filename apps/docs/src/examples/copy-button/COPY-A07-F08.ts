import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F08',
    title: 'Locale switching at run time',
    description:
      'Switching locale at runtime updates translated labels, direction and number formatting while keeping success state, count and focus intact, emitting war-copy-button-locale-change.',
    expectedBehavior:
      'Click Copy first, then use the locale buttons below to switch language and direction while preserving state and focus.',
    controls: [
      choice('locale', 'Initial locale', 'en-US', ['en-US', 'es-ES', 'ar-EG']),
    ],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const el = copyButton(target, '', [
        ['locale', String(locale)],
        ['value', 'WARUI-LIVE-LOCALE'],
        ['success-duration', '0'],
        ['show-count', true],
      ]);
      const bar = doc.createElement('div');
      bar.style.display = 'flex';
      bar.style.gap = 'var(--war-space-sm)';
      bar.style.marginBlock = 'var(--war-space-sm)';
      const log = doc.createElement('p');
      log.textContent = 'Locale change events: none yet.';
      el.addEventListener('war-copy-button-locale-change', (ev) => {
        const detail = (ev as CustomEvent<{ locale: string; direction: string }>).detail;
        log.textContent = `war-copy-button-locale-change → ${detail.locale} (${detail.direction})`;
      });
      for (const next of ['en-US', 'es-ES', 'ar-EG']) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.textContent = next;
        btn.addEventListener('click', () => el.setAttribute('locale', next));
        bar.append(btn);
      }
      target.append(bar, log);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['locale', 'es-ES'],
      ['value', 'WARUI-LIVE-LOCALE'],
      ['success-duration', '0'],
      ['show-count', true],
    ]),
);
